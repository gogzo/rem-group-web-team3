<?php

namespace App\Scheduling;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Sleep;

/**
 * Minimal client for an OpenAI-compatible Chat Completions API (Groq by default), through Laravel's Http client.
 * Retries 429 and 5xx with backoff, honouring retry-after; counts requests and tokens for the run log.
 */
class AiClient
{
    private const ATTEMPTS = 3;

    public int $requests = 0;

    public int $promptTokens = 0;

    public int $completionTokens = 0;

    public function model(): string
    {
        return (string) config('rem.ai.model');
    }

    /**
     * @param  array<string, mixed>  $payload  Chat Completions body without "model"
     * @return array<string, mixed> the assistant message (choices[0].message)
     */
    public function chat(array $payload): array
    {
        $body = ['model' => $this->model(), ...$payload];
        if (filled(config('rem.ai.reasoning_effort'))) {
            $body['reasoning_effort'] = config('rem.ai.reasoning_effort');
        }

        for ($attempt = 1; ; $attempt++) {
            $this->requests++;
            try {
                $response = Http::baseUrl(config('rem.ai.base_url'))
                    ->withToken((string) config('rem.ai.api_key'))
                    ->acceptJson()
                    ->timeout((int) config('rem.ai.timeout'))
                    ->post('/chat/completions', $body);
            } catch (ConnectionException $e) {
                if ($attempt >= self::ATTEMPTS) {
                    throw new AiException('Could not reach the AI API: '.$e->getMessage(), previous: $e);
                }
                Sleep::for(2 ** $attempt)->seconds();

                continue;
            }

            if ($response->successful()) {
                return $this->message($response);
            }

            $retryable = $response->status() === 429 || $response->serverError();
            if (! $retryable || $attempt >= self::ATTEMPTS) {
                $error = 'AI API HTTP '.$response->status().': '.mb_substr((string) $response->json('error.message', $response->body()), 0, 300);
                throw $response->status() === 429 ? new AiRateLimited($error) : new AiException($error);
            }

            Sleep::for($this->waitSeconds($response, $attempt))->seconds();
        }
    }

    private function message(Response $response): array
    {
        $this->promptTokens += (int) $response->json('usage.prompt_tokens', 0);
        $this->completionTokens += (int) $response->json('usage.completion_tokens', 0);
        $message = $response->json('choices.0.message');
        if (! is_array($message)) {
            throw new AiException('The AI API answered without a message.');
        }

        return $message;
    }

    /** retry-after (seconds) when given, else exponential backoff; never longer than max_retry_wait. */
    private function waitSeconds(Response $response, int $attempt): int
    {
        $header = $response->header('retry-after');
        $seconds = is_numeric($header) ? (int) ceil((float) $header) : 2 ** $attempt;

        return max(1, min($seconds, (int) config('rem.ai.max_retry_wait')));
    }
}

<?php

namespace App\Models;

use App\Enums\AiRunOutcome;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** One run of the AI scheduler: model, tokens, time and outcome, so cost and failures can be seen. */
class AiRun extends Model
{
    protected $fillable = ['inquiry_id', 'meeting_id', 'model', 'prompt_tokens', 'completion_tokens', 'duration_ms', 'requests', 'outcome', 'error'];

    protected function casts(): array
    {
        return ['outcome' => AiRunOutcome::class];
    }

    public function inquiry(): BelongsTo
    {
        return $this->belongsTo(Inquiry::class);
    }

    public function meeting(): BelongsTo
    {
        return $this->belongsTo(Meeting::class);
    }
}

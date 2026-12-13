<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Public pages carry an ETag, so a returning visitor's browser gets "304 Not Modified" (no body) when the
 * page did not change (app/Http/Middleware/RevalidatePages.php).
 */
class PageCacheTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    public function test_a_page_has_an_etag_and_is_private_and_revalidated(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $this->assertNotEmpty($response->headers->get('ETag'));
        $cache = $response->headers->get('Cache-Control');
        $this->assertStringContainsString('no-cache', $cache);
        $this->assertStringContainsString('private', $cache);
        $this->assertStringNotContainsString('public', $cache);
    }

    public function test_the_same_etag_gets_an_empty_304(): void
    {
        $etag = $this->get('/mk/properties')->headers->get('ETag');

        $response = $this->get('/mk/properties', ['If-None-Match' => $etag]);

        $response->assertStatus(304);
        $this->assertSame('', $response->getContent());
    }

    public function test_the_etag_apache_marks_as_compressed_still_matches(): void
    {
        $etag = $this->get('/services')->headers->get('ETag');

        // mod_deflate sends W/"hash" out as W/"hash-gzip" and the browser sends that back.
        $this->get('/services', ['If-None-Match' => substr($etag, 0, -1).'-gzip"'])->assertStatus(304);
    }

    public function test_a_changed_page_or_another_answer_is_sent_in_full(): void
    {
        $this->get('/', ['If-None-Match' => 'W/"something-else"'])->assertOk();

        // An Inertia visit to the same URL is a different answer (JSON) with its own ETag.
        $html = $this->get('/about')->headers->get('ETag');
        $json = $this->get('/about', ['X-Inertia' => 'true', 'X-Inertia-Version' => $this->inertiaVersion()]);
        $json->assertOk();
        $this->assertNotSame($html, $json->headers->get('ETag'));
        $this->get('/about', ['X-Inertia' => 'true', 'X-Inertia-Version' => $this->inertiaVersion(), 'If-None-Match' => $json->headers->get('ETag')])
            ->assertStatus(304);
    }

    public function test_errors_and_form_posts_are_not_cached(): void
    {
        $this->get('/property/does-not-exist')->assertNotFound()->assertHeaderMissing('ETag');
        $this->post('/inquiries', [])->assertHeaderMissing('ETag');
    }

    private function inertiaVersion(): string
    {
        return (string) app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request());
    }
}

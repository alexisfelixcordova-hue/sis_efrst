<?php

namespace Tests\Feature;

use Tests\TestCase;

class FrontendCacheHeadersTest extends TestCase
{
    public function test_frontend_entry_routes_are_not_cached(): void
    {
        foreach (['/', '/dashboard'] as $path) {
            $response = $this->get($path)->assertOk();
            $cacheControl = $response->headers->get('Cache-Control');

            $this->assertStringContainsString('no-store', $cacheControl);
            $this->assertStringContainsString('no-cache', $cacheControl);
            $this->assertStringContainsString('max-age=0', $cacheControl);
        }
    }
}

<?php

namespace Tests\Feature;

use Tests\TestCase;

class FrontendDeliveryTest extends TestCase
{
    public function test_root_and_frontend_paths_serve_the_react_entry_point(): void
    {
        $this->get('/')
            ->assertOk();

        $this->get('/login')
            ->assertOk();

        $this->assertStringContainsString(
            '<div id="root"></div>',
            file_get_contents(public_path('index.html'))
        );
    }

    public function test_api_routes_are_not_captured_by_the_frontend_fallback(): void
    {
        $this->get('/api/login')->assertStatus(405);
    }
}

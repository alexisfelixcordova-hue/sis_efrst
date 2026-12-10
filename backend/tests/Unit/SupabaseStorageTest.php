<?php

namespace Tests\Unit;

use App\Support\SupabaseStorage;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SupabaseStorageTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.supabase.url' => 'https://supabase.test',
            'services.supabase.bucket' => 'efsrt-test',
            'services.supabase.service_role_key' => 'test-service-role-key',
        ]);
    }

    public function test_upload_returns_a_public_url_and_sends_the_file_to_the_configured_bucket(): void
    {
        Http::fake(['*' => Http::response([], 200)]);

        $url = app(SupabaseStorage::class)->upload(
            UploadedFile::fake()->create('informe.pdf', 5, 'application/pdf'),
            'evidencias_temp'
        );

        $this->assertStringStartsWith(
            'https://supabase.test/storage/v1/object/public/efsrt-test/evidencias_temp/',
            $url
        );
        Http::assertSent(fn (ClientRequest $request) =>
            $request->method() === 'POST'
            && str_starts_with(
                $request->url(),
                'https://supabase.test/storage/v1/object/efsrt-test/evidencias_temp/'
            )
            && $request->hasHeader('apikey', 'test-service-role-key')
        );
    }

    public function test_delete_only_removes_objects_from_the_configured_supabase_project(): void
    {
        Http::fake(['*' => Http::response([], 200)]);

        $deleted = app(SupabaseStorage::class)->delete(
            'https://supabase.test/storage/v1/object/public/efsrt-test/perfiles/foto.jpg'
        );
        $externalDeleted = app(SupabaseStorage::class)->delete(
            'https://other-storage.test/storage/v1/object/public/efsrt-test/foto.jpg'
        );

        $this->assertTrue($deleted);
        $this->assertFalse($externalDeleted);
        Http::assertSentCount(1);
        Http::assertSent(fn (ClientRequest $request) =>
            $request->method() === 'DELETE'
            && $request->url() === 'https://supabase.test/storage/v1/object/efsrt-test'
        );
    }
}

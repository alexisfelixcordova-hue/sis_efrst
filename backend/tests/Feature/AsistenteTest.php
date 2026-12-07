<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AsistenteTest extends TestCase
{
    public function test_chat_uses_the_configured_gemini_key_and_returns_the_answer(): void
    {
        config([
            'services.gemini.api_key' => 'test-gemini-key',
            'services.gemini.model' => 'gemini-test-model',
        ]);
        Cache::put('asistente_datos_sistema', 'Datos actuales: sin datos.', 30);
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [[
                    'content' => [
                        'parts' => [['text' => 'Puedes revisar el expediente desde el menú principal.']],
                    ],
                ]],
            ], 200),
        ]);

        $usuario = new User;
        $usuario->setAttribute('id_usuario', 1);
        Sanctum::actingAs($usuario);

        $this->postJson('/api/asistente', [
            'mensaje' => '¿Dónde reviso un expediente?',
            'historial' => [],
        ])->assertOk()->assertJson([
            'success' => true,
            'respuesta' => 'Puedes revisar el expediente desde el menú principal.',
        ]);

        Http::assertSent(fn (ClientRequest $request) => $request->hasHeader('x-goog-api-key', 'test-gemini-key')
            && str_contains($request->url(), 'gemini-test-model')
        );
    }

    public function test_chat_reports_missing_gemini_configuration_without_calling_the_provider(): void
    {
        config(['services.gemini.api_key' => null]);
        Http::fake();

        $usuario = new User;
        $usuario->setAttribute('id_usuario', 1);
        Sanctum::actingAs($usuario);

        $this->postJson('/api/asistente', [
            'mensaje' => '¿Dónde reviso un expediente?',
            'historial' => [],
        ])->assertServiceUnavailable()->assertJson([
            'success' => false,
            'message' => 'El asistente no está configurado. Contacta al administrador.',
        ]);

        Http::assertNothingSent();
    }
}

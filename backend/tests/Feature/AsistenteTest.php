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
        Cache::put('asistente_datos_sistema_1_1', 'Datos actuales: sin datos.', 30);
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
        $usuario->setAttribute('id_rol', 1);
        Sanctum::actingAs($usuario);

        $this->postJson('/api/asistente', [
            'mensaje' => 'Busca DNI 12345678, correo usuario@example.com, de Juan Pérez.',
            'historial' => [
                ['rol' => 'user', 'texto' => 'Mi DNI es 87654321 y soy María López.'],
            ],
        ])->assertOk()->assertJson([
            'success' => true,
            'respuesta' => 'Puedes revisar el expediente desde el menú principal.',
        ]);

        Http::assertSent(fn (ClientRequest $request) => $request->hasHeader('x-goog-api-key', 'test-gemini-key')
            && str_contains($request->url(), 'gemini-test-model')
            && ! str_contains($request->body(), '12345678')
            && ! str_contains($request->body(), '87654321')
            && ! str_contains($request->body(), 'usuario@example.com')
            && ! str_contains($request->body(), 'Juan Pérez')
            && ! str_contains($request->body(), 'María López')
        );
    }

    public function test_chat_reports_missing_gemini_configuration_without_calling_the_provider(): void
    {
        config(['services.gemini.api_key' => null]);
        Http::fake();

        $usuario = new User;
        $usuario->setAttribute('id_usuario', 1);
        $usuario->setAttribute('id_rol', 1);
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

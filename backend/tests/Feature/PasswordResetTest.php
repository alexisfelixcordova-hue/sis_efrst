<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\UserPasswordResetNotification;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    private bool $schemaPreparado = false;

    protected function setUp(): void
    {
        parent::setUp();

        if (! in_array('sqlite', \PDO::getAvailableDrivers(), true)) {
            $this->markTestSkipped('La extensión pdo_sqlite no está instalada.');
        }

        Schema::create('usuarios', function (Blueprint $table) {
            $table->id('id_usuario');
            $table->string('dni')->unique();
            $table->string('nombres');
            $table->string('apellidos');
            $table->string('correo')->unique();
            $table->string('contrasena_hash');
            $table->timestamps();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('personal_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->morphs('tokenable');
            $table->string('name');
            $table->string('token');
            $table->timestamps();
        });

        $this->schemaPreparado = true;
    }

    protected function tearDown(): void
    {
        if ($this->schemaPreparado) {
            Schema::dropIfExists('personal_access_tokens');
            Schema::dropIfExists('password_reset_tokens');
            Schema::dropIfExists('usuarios');
        }

        parent::tearDown();
    }

    public function test_requesting_a_reset_link_does_not_disclose_whether_the_account_exists(): void
    {
        Notification::fake();
        $user = $this->crearUsuario();

        $knownEmailResponse = $this->postJson('/api/password/forgot', [
            'correo' => $user->correo,
        ])->assertOk();

        $unknownEmailResponse = $this->postJson('/api/password/forgot', [
            'correo' => 'desconocido@example.com',
        ])->assertOk();

        $this->assertSame($knownEmailResponse->json('message'), $unknownEmailResponse->json('message'));
        Notification::assertSentTo($user, UserPasswordResetNotification::class);
    }

    public function test_valid_reset_token_changes_password_and_revokes_access_tokens(): void
    {
        $user = $this->crearUsuario();
        $user->tokens()->create([
            'name' => 'sesion previa',
            'token' => hash('sha256', 'token-de-prueba'),
        ]);
        $token = Password::createToken($user);

        $this->postJson('/api/password/reset', [
            'correo' => $user->correo,
            'token' => $token,
            'password' => 'nueva-clave-segura',
            'password_confirmation' => 'nueva-clave-segura',
        ])->assertOk();

        $this->assertTrue(Hash::check('nueva-clave-segura', $user->fresh()->contrasena_hash));
        $this->assertSame(0, DB::table('personal_access_tokens')->count());
    }

    private function crearUsuario(): User
    {
        return User::create([
            'dni' => '12345678',
            'nombres' => 'Admin',
            'apellidos' => 'Prueba',
            'correo' => 'admin@example.com',
            'contrasena_hash' => Hash::make('contrasena-anterior'),
            'id_rol' => 1,
        ]);
    }
}

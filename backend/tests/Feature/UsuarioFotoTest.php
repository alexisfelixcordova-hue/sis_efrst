<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class UsuarioFotoTest extends TestCase
{
    private bool $schemaPreparado = false;

    protected function setUp(): void
    {
        parent::setUp();

        if (! in_array('sqlite', \PDO::getAvailableDrivers(), true)) {
            $this->markTestSkipped('La extensión pdo_sqlite no está instalada.');
        }

        Schema::dropIfExists('usuarios');
        Schema::dropIfExists('roles');

        Schema::create('roles', function (Blueprint $table) {
            $table->id('id_rol');
            $table->string('nombre_rol');
            $table->timestamps();
        });

        Schema::create('usuarios', function (Blueprint $table) {
            $table->id('id_usuario');
            $table->string('dni')->unique();
            $table->string('nombres');
            $table->string('apellidos');
            $table->string('correo')->unique();
            $table->string('telefono')->nullable();
            $table->string('foto_perfil')->nullable();
            $table->string('contrasena_hash');
            $table->string('estado_cuenta')->default('Activo');
            $table->unsignedBigInteger('id_rol');
            $table->timestamps();
        });

        config([
            'services.supabase.url' => 'https://supabase.test',
            'services.supabase.bucket' => 'efsrt-test',
            'services.supabase.service_role_key' => 'test-service-role-key',
        ]);
        Http::fake(['*' => Http::response([], 200)]);
        $this->schemaPreparado = true;
    }

    protected function tearDown(): void
    {
        if ($this->schemaPreparado) {
            Schema::dropIfExists('usuarios');
            Schema::dropIfExists('roles');
        }

        parent::tearDown();
    }

    public function test_new_user_photo_is_saved_and_linked_to_the_account(): void
    {
        \Illuminate\Support\Facades\DB::table('roles')->insert([
            'id_rol' => 2,
            'nombre_rol' => 'Docente',
        ]);

        $administrador = new User();
        $administrador->setAttribute('id_usuario', 1);
        $administrador->setAttribute('id_rol', 1);
        Sanctum::actingAs($administrador);

        $response = $this->post('/api/usuarios', [
            'dni' => '12345678',
            'name' => 'Ana María',
            'apellidos' => 'Pérez Gómez',
            'correo' => 'ana@example.com',
            'password' => 'password123',
            'rol_id' => 2,
            'telefono' => '987654321',
            'foto' => UploadedFile::fake()->image('ana.png'),
        ])->assertCreated();

        $foto = $response->json('data.foto_perfil');
        $this->assertStringStartsWith(
            'https://supabase.test/storage/v1/object/public/efsrt-test/perfiles/',
            $foto
        );
        $this->assertSame($foto, \Illuminate\Support\Facades\DB::table('usuarios')->value('foto_perfil'));
        Http::assertSentCount(1);
    }

    public function test_create_rejects_invalid_dni_phone_and_names_with_spanish_errors(): void
    {
        DB::table('roles')->insert([
            'id_rol' => 2,
            'nombre_rol' => 'Docente',
        ]);

        $administrador = new User();
        $administrador->setAttribute('id_usuario', 1);
        $administrador->setAttribute('id_rol', 1);
        Sanctum::actingAs($administrador);

        $this->postJson('/api/usuarios', [
            'dni' => '1234567',
            'name' => 'Ana3',
            'apellidos' => 'Prueba',
            'correo' => 'ana@example.com',
            'password' => 'password123',
            'rol_id' => 2,
            'telefono' => '12345678',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['dni', 'name', 'telefono'])
            ->assertJsonPath('errors.dni.0', 'El DNI debe tener exactamente 8 dígitos.');
    }

    public function test_update_rejects_invalid_dni_phone_and_names(): void
    {
        DB::table('usuarios')->insert([
            'id_usuario' => 2,
            'dni' => '87654321',
            'nombres' => 'Luis',
            'apellidos' => 'Prueba',
            'correo' => 'luis@example.com',
            'contrasena_hash' => Hash::make('contrasena-vigente'),
            'id_rol' => 2,
        ]);

        $administrador = new User();
        $administrador->setAttribute('id_usuario', 1);
        $administrador->setAttribute('id_rol', 1);
        Sanctum::actingAs($administrador);

        $this->putJson('/api/usuarios/2', [
            'dni' => '123',
            'nombres' => 'Luis2',
            'apellidos' => 'Prueba',
            'telefono' => '12345',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['dni', 'nombres', 'telefono']);
    }

    public function test_admin_can_change_user_password_without_exposing_it_in_the_response(): void
    {
        $passwordAnterior = Hash::make('contrasena-anterior');
        DB::table('usuarios')->insert([
            'id_usuario' => 2,
            'dni' => '87654321',
            'nombres' => 'Luis',
            'apellidos' => 'Prueba',
            'correo' => 'luis@example.com',
            'contrasena_hash' => $passwordAnterior,
            'id_rol' => 2,
        ]);

        $administrador = new User();
        $administrador->setAttribute('id_usuario', 1);
        $administrador->setAttribute('id_rol', 1);
        Sanctum::actingAs($administrador);

        $response = $this->putJson('/api/usuarios/2', [
            'password' => 'nueva-clave-segura',
            'password_confirmation' => 'nueva-clave-segura',
        ])->assertOk();

        $hashGuardado = DB::table('usuarios')->where('id_usuario', 2)->value('contrasena_hash');
        $this->assertTrue(Hash::check('nueva-clave-segura', $hashGuardado));
        $this->assertFalse(Hash::check('contrasena-anterior', $hashGuardado));
        $this->assertArrayNotHasKey('contrasena_hash', $response->json('data'));
    }

    public function test_omitting_password_keeps_existing_user_password(): void
    {
        $hashExistente = Hash::make('contrasena-vigente');
        DB::table('usuarios')->insert([
            'id_usuario' => 2,
            'dni' => '87654321',
            'nombres' => 'Luis',
            'apellidos' => 'Prueba',
            'correo' => 'luis@example.com',
            'contrasena_hash' => $hashExistente,
            'id_rol' => 2,
        ]);

        $administrador = new User();
        $administrador->setAttribute('id_usuario', 1);
        $administrador->setAttribute('id_rol', 1);
        Sanctum::actingAs($administrador);

        $this->putJson('/api/usuarios/2', ['nombres' => 'Luis actualizado'])->assertOk();

        $this->assertSame(
            $hashExistente,
            DB::table('usuarios')->where('id_usuario', 2)->value('contrasena_hash')
        );
    }
}

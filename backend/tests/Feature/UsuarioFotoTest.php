<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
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

        Storage::fake('public');
        $this->schemaPreparado = true;
    }

    protected function tearDown(): void
    {
        if ($this->schemaPreparado) {
            Schema::dropIfExists('usuarios');
            Schema::dropIfExists('roles');
            Storage::disk('public')->deleteDirectory('perfiles');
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
            'name' => 'Ana',
            'apellidos' => 'Prueba',
            'correo' => 'ana@example.com',
            'password' => 'password123',
            'rol_id' => 2,
            'foto' => UploadedFile::fake()->image('ana.png'),
        ])->assertCreated();

        $foto = $response->json('data.foto_perfil');
        $this->assertStringStartsWith('/storage/perfiles/', $foto);
        Storage::disk('public')->assertExists(substr($foto, strlen('/storage/')));
        $this->assertSame($foto, \Illuminate\Support\Facades\DB::table('usuarios')->value('foto_perfil'));
    }
}

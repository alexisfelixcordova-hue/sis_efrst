<?php

namespace Tests\Feature;

use App\Models\Estudiante;
use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class EstudianteFotoTest extends TestCase
{
    private bool $schemaPreparado = false;

    protected function setUp(): void
    {
        parent::setUp();

        if (! in_array('sqlite', \PDO::getAvailableDrivers(), true)) {
            $this->markTestSkipped('La extensión pdo_sqlite no está instalada.');
        }

        Schema::dropIfExists('estudiantes');
        Schema::create('estudiantes', function (Blueprint $table) {
            $table->id('id_estudiante');
            $table->string('dni', 8)->unique();
            $table->string('nombres');
            $table->string('apellidos');
            $table->string('correo')->nullable();
            $table->string('telefono')->nullable();
            $table->string('programa_estudios')->nullable();
            $table->string('semestre')->nullable();
            $table->string('estado')->nullable();
            $table->string('direccion')->nullable();
            $table->string('foto_url')->nullable();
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
            Schema::dropIfExists('estudiantes');
        }

        parent::tearDown();
    }

    public function test_student_photo_can_be_uploaded_replaced_and_removed(): void
    {
        $usuario = new User();
        $usuario->setAttribute('id_usuario', 29);
        Sanctum::actingAs($usuario);

        $creado = $this->post('/api/estudiantes', [
            'dni' => '98765432',
            'nombres' => 'Ana',
            'apellidos' => 'Prueba',
            'semestre' => 'VI Semestre',
            'direccion' => 'Av. Perú 123',
            'correo' => 'ana.prueba@example.com',
            'telefono' => '987654321',
            'programa_estudios' => 'Diseño y Programación Web',
            'estado' => 'En progreso',
            'foto' => UploadedFile::fake()->image('alumna.png'),
        ])->assertCreated()
            ->assertJsonPath('data.programa_estudios', 'Diseño y Programación Web')
            ->assertJsonPath('data.direccion', 'Av. Perú 123');

        $estudianteId = $creado->json('data.id_estudiante');
        $fotoInicial = $creado->json('data.foto_url');
        $this->assertStringStartsWith(
            'https://supabase.test/storage/v1/object/public/efsrt-test/estudiantes/',
            $fotoInicial
        );

        $actualizado = $this->post('/api/estudiantes/'.$estudianteId, [
            '_method' => 'PUT',
            'dni' => '98765432',
            'nombres' => 'Ana',
            'apellidos' => 'Prueba',
            'correo' => 'ana.prueba@example.com',
            'telefono' => '987654321',
            'programa_estudios' => 'Diseño y Programación Web',
            'semestre' => 'VI Semestre',
            'direccion' => 'Av. Perú 123',
            'estado' => 'En progreso',
            'foto' => UploadedFile::fake()->image('alumna-actualizada.png'),
        ])->assertOk();

        $fotoActualizada = $actualizado->json('data.foto_url');
        $this->assertStringStartsWith(
            'https://supabase.test/storage/v1/object/public/efsrt-test/estudiantes/',
            $fotoActualizada
        );
        $this->assertNotSame($fotoInicial, $fotoActualizada);

        $this->post('/api/estudiantes/'.$estudianteId, [
            '_method' => 'PUT',
            'dni' => '98765432',
            'nombres' => 'Ana',
            'apellidos' => 'Prueba',
            'correo' => 'ana.prueba@example.com',
            'telefono' => '987654321',
            'programa_estudios' => 'Diseño y Programación Web',
            'semestre' => 'VI Semestre',
            'direccion' => 'Av. Perú 123',
            'estado' => 'En progreso',
            'eliminar_foto' => '1',
        ])->assertOk()->assertJsonPath('data.foto_url', null);

        $this->assertNull(Estudiante::find($estudianteId)->foto_url);
        Http::assertSentCount(4);
    }

    public function test_student_creation_rejects_a_different_study_program(): void
    {
        $usuario = new User();
        $usuario->setAttribute('id_usuario', 29);
        Sanctum::actingAs($usuario);

        $this->postJson('/api/estudiantes', [
            'dni' => '12345678',
            'nombres' => 'Ana',
            'apellidos' => 'Prueba',
            'semestre' => 'VI Semestre',
            'programa_estudios' => 'Contabilidad',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('programa_estudios');
    }

    public function test_student_creation_rejects_invalid_personal_fields(): void
    {
        $usuario = new User();
        $usuario->setAttribute('id_usuario', 29);
        Sanctum::actingAs($usuario);

        $this->postJson('/api/estudiantes', [
            'dni' => '12345',
            'nombres' => 'Ana3',
            'apellidos' => 'Prueba',
            'telefono' => '1234',
            'semestre' => 'VI Semestre',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['dni', 'nombres', 'telefono']);
    }

    public function test_student_update_rejects_invalid_personal_fields(): void
    {
        $usuario = new User();
        $usuario->setAttribute('id_usuario', 29);
        Sanctum::actingAs($usuario);

        $estudiante = Estudiante::create([
            'dni' => '98765432',
            'nombres' => 'Ana',
            'apellidos' => 'Prueba',
            'semestre' => 'VI Semestre',
        ]);

        $this->putJson('/api/estudiantes/'.$estudiante->id_estudiante, [
            'dni' => '98765432',
            'nombres' => 'Ana3',
            'apellidos' => 'Prueba',
            'correo' => 'ana.prueba@example.com',
            'telefono' => '1234',
            'programa_estudios' => 'Diseño y Programación Web',
            'semestre' => 'VI Semestre',
            'direccion' => 'Av. Perú 123',
            'estado' => 'En progreso',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['nombres', 'telefono']);
    }

    public function test_student_creation_rejects_duplicate_full_name(): void
    {
        $usuario = new User();
        $usuario->setAttribute('id_usuario', 29);
        Sanctum::actingAs($usuario);

        Estudiante::create([
            'dni' => '98765432',
            'nombres' => 'Ana María',
            'apellidos' => 'Prueba Pérez',
            'correo' => 'ana@example.com',
            'telefono' => '987654321',
            'programa_estudios' => 'Diseño y Programación Web',
            'semestre' => 'VI Semestre',
            'direccion' => 'Av. Perú 123',
            'estado' => 'En progreso',
        ]);

        $this->postJson('/api/estudiantes', [
            'dni' => '12345678',
            'nombres' => 'ANA MARIA',
            'apellidos' => 'PRUEBA PEREZ',
            'correo' => 'otra@example.com',
            'telefono' => '912345678',
            'programa_estudios' => 'Diseño y Programación Web',
            'semestre' => 'VI Semestre',
            'direccion' => 'Jr. Lima 456',
            'estado' => 'En progreso',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('nombres');
    }
}

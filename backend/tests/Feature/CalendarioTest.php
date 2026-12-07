<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CalendarioTest extends TestCase
{
    private bool $schemaPreparado = false;

    protected function setUp(): void
    {
        parent::setUp();

        if (! in_array('sqlite', \PDO::getAvailableDrivers(), true)) {
            $this->markTestSkipped('La extensión pdo_sqlite no está instalada.');
        }

        Schema::dropIfExists('eventos');
        Schema::dropIfExists('calendario_tareas');
        Schema::dropIfExists('calendario_notas');

        Schema::create('eventos', function (Blueprint $table) {
            $table->id('id_evento');
            $table->unsignedBigInteger('id_usuario');
            $table->unsignedBigInteger('id_empresa')->nullable();
            $table->unsignedBigInteger('id_estudiante')->nullable();
            $table->string('titulo', 150);
            $table->text('nota')->nullable();
            $table->string('tipo', 10)->default('Otro');
            $table->date('fecha');
            $table->time('hora_inicio');
            $table->time('hora_fin');
            $table->timestamps();
        });

        Schema::create('calendario_tareas', function (Blueprint $table) {
            $table->id('id_tarea');
            $table->unsignedBigInteger('id_usuario');
            $table->string('texto');
            $table->boolean('hecha')->default(false);
            $table->integer('orden')->default(0);
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('calendario_notas', function (Blueprint $table) {
            $table->unsignedBigInteger('id_usuario')->primary();
            $table->text('contenido')->default('');
            $table->timestampTz('updated_at')->nullable();
        });

        $this->schemaPreparado = true;
    }

    protected function tearDown(): void
    {
        if ($this->schemaPreparado) {
            Schema::dropIfExists('eventos');
            Schema::dropIfExists('calendario_tareas');
            Schema::dropIfExists('calendario_notas');
        }

        parent::tearDown();
    }

    public function test_calendar_can_load_and_save_notes(): void
    {
        $usuario = new User();
        $usuario->setAttribute('id_usuario', 17);
        Sanctum::actingAs($usuario);

        $this->getJson('/api/calendario')
            ->assertOk()
            ->assertJsonPath('eventos', [])
            ->assertJsonPath('tareas', [])
            ->assertJsonPath('notas', '');

        $this->putJson('/api/calendario/notas', ['contenido' => 'Revisar el expediente'])
            ->assertOk()
            ->assertJsonPath('notas', 'Revisar el expediente');

        $this->getJson('/api/calendario')
            ->assertOk()
            ->assertJsonPath('notas', 'Revisar el expediente');
    }
}

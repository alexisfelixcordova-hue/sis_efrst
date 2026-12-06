<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DashboardResumenTest extends TestCase
{
    private bool $schemaPreparado = false;

    protected function setUp(): void
    {
        parent::setUp();

        if (! in_array('sqlite', \PDO::getAvailableDrivers(), true)) {
            $this->markTestSkipped('La extensión pdo_sqlite no está instalada.');
        }

        Schema::dropIfExists('expediente_efsrt');
        Schema::dropIfExists('estudiantes');
        Schema::dropIfExists('proyectos');
        Schema::dropIfExists('modulos_profesionales');

        Schema::create('estudiantes', function (Blueprint $table) {
            $table->bigIncrements('id_estudiante');
        });

        Schema::create('expediente_efsrt', function (Blueprint $table) {
            $table->bigIncrements('id_expediente');
            $table->unsignedBigInteger('id_estudiante')->nullable();
            $table->string('estado_efsrt')->nullable();
            $table->unsignedInteger('horas_acumuladas')->default(0);
        });

        $this->schemaPreparado = true;
    }

    protected function tearDown(): void
    {
        if ($this->schemaPreparado) {
            Schema::dropIfExists('expediente_efsrt');
            Schema::dropIfExists('estudiantes');
            Schema::dropIfExists('proyectos');
            Schema::dropIfExists('modulos_profesionales');
        }

        parent::tearDown();
    }

    public function test_dashboard_counts_validated_hours_from_efsrt_columns(): void
    {
        DB::table('estudiantes')->insert([
            ['id_estudiante' => 1],
            ['id_estudiante' => 2],
            ['id_estudiante' => 3],
        ]);

        DB::table('expediente_efsrt')->insert([
            ['id_estudiante' => 1, 'estado_efsrt' => 'Verificado', 'horas_acumuladas' => 120],
            ['id_estudiante' => 2, 'estado_efsrt' => 'CALIFICADO', 'horas_acumuladas' => 80],
            ['id_estudiante' => 3, 'estado_efsrt' => 'Observado', 'horas_acumuladas' => 40],
            ['id_estudiante' => 3, 'estado_efsrt' => 'En revisión', 'horas_acumuladas' => 30],
        ]);

        $usuario = new User();
        $usuario->setAttribute('id_usuario', 1);
        $usuario->setAttribute('id_rol', 1);
        Sanctum::actingAs($usuario);

        $this->getJson('/api/dashboard/resumen')
            ->assertOk()
            ->assertJsonPath('revisionesEfsrt', 4)
            ->assertJsonPath('horasValidadas', 200)
            ->assertJsonPath('metaInstitucional', 50)
            ->assertJsonPath('estadosRevisiones.0.total', 2)
            ->assertJsonPath('estadosRevisiones.1.total', 1)
            ->assertJsonPath('estadosRevisiones.2.total', 1)
            ->assertJsonCount(3, 'modulos')
            ->assertJsonPath('modulos.0.horas', 0);
    }

    public function test_dashboard_returns_three_modules_with_real_hours_and_active_projects(): void
    {
        Schema::table('expediente_efsrt', function (Blueprint $table) {
            $table->unsignedBigInteger('id_modulo')->nullable();
        });

        Schema::create('modulos_profesionales', function (Blueprint $table) {
            $table->bigIncrements('id_modulo');
            $table->unsignedInteger('numero_modulo');
            $table->string('nombre_modulo');
        });

        Schema::create('proyectos', function (Blueprint $table) {
            $table->bigIncrements('id_proyecto');
            $table->unsignedBigInteger('id_modulo');
            $table->string('estado');
        });

        DB::table('modulos_profesionales')->insert([
            ['id_modulo' => 17, 'numero_modulo' => 1, 'nombre_modulo' => 'Diseño web y herramientas multimedia'],
            ['id_modulo' => 8, 'numero_modulo' => 2, 'nombre_modulo' => 'Integración de Aplicaciones Web y Móviles'],
            ['id_modulo' => 23, 'numero_modulo' => 3, 'nombre_modulo' => 'Integración de Aplicaciones web y móviles'],
            ['id_modulo' => 31, 'numero_modulo' => 4, 'nombre_modulo' => 'Módulo extra'],
        ]);

        DB::table('expediente_efsrt')->insert([
            ['id_estudiante' => 1, 'id_modulo' => 17, 'estado_efsrt' => 'Verificado', 'horas_acumuladas' => 50],
            ['id_estudiante' => 2, 'id_modulo' => 17, 'estado_efsrt' => 'Observado', 'horas_acumuladas' => 30],
            ['id_estudiante' => 2, 'id_modulo' => 8, 'estado_efsrt' => 'CALIFICADO', 'horas_acumuladas' => 40],
            ['id_estudiante' => 3, 'id_modulo' => 23, 'estado_efsrt' => 'APROBADO', 'horas_acumuladas' => 20],
            ['id_estudiante' => 3, 'id_modulo' => 31, 'estado_efsrt' => 'APROBADO', 'horas_acumuladas' => 90],
        ]);

        DB::table('proyectos')->insert([
            ['id_modulo' => 17, 'estado' => 'En curso'],
            ['id_modulo' => 17, 'estado' => 'Finalizado'],
            ['id_modulo' => 8, 'estado' => 'Por iniciar'],
            ['id_modulo' => 23, 'estado' => 'Por iniciar'],
            ['id_modulo' => 31, 'estado' => 'En curso'],
        ]);

        $usuario = new User();
        $usuario->setAttribute('id_usuario', 1);
        $usuario->setAttribute('id_rol', 1);
        Sanctum::actingAs($usuario);

        $this->getJson('/api/dashboard/resumen?periodo=All')
            ->assertOk()
            ->assertJsonCount(3, 'modulos')
            ->assertJsonPath('modulos.0.id_modulo', 17)
            ->assertJsonPath('modulos.0.m', 'Diseño web y herramientas multimedia')
            ->assertJsonPath('modulos.0.horas', 50)
            ->assertJsonPath('modulos.0.proy', 1)
            ->assertJsonPath('modulos.1.id_modulo', 8)
            ->assertJsonPath('modulos.1.horas', 40)
            ->assertJsonPath('modulos.2.id_modulo', 23)
            ->assertJsonPath('modulos.2.horas', 20);
    }

    public function test_dashboard_summary_is_limited_to_administrators(): void
    {
        $usuario = new User();
        $usuario->setAttribute('id_usuario', 2);
        $usuario->setAttribute('id_rol', 2);
        Sanctum::actingAs($usuario);

        $this->getJson('/api/dashboard/resumen')->assertForbidden();
    }
}

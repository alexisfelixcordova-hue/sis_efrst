<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ReporteEstadisticasTest extends TestCase
{
    private bool $schemaPreparado = false;

    protected function setUp(): void
    {
        parent::setUp();

        if (! in_array('sqlite', \PDO::getAvailableDrivers(), true)) {
            $this->markTestSkipped('La extensión pdo_sqlite no está instalada.');
        }

        foreach ([
            'usuarios',
            'roles',
            'estudiantes',
            'docentes',
            'asignacion_asesores',
            'expediente_efsrt',
            'evidencias_efsrt',
            'constancias_emitidas',
            'empresas_convenio',
            'modulos_profesionales',
            'proyectos',
        ] as $tabla) {
            Schema::dropIfExists($tabla);
        }

        Schema::create('usuarios', function (Blueprint $table) {
            $table->bigIncrements('id_usuario');
            $table->unsignedBigInteger('id_rol');
        });
        Schema::create('roles', function (Blueprint $table) {
            $table->bigIncrements('id_rol');
            $table->string('nombre_rol');
        });
        Schema::create('estudiantes', function (Blueprint $table) {
            $table->bigIncrements('id_estudiante');
            $table->string('programa_estudios')->nullable();
        });
        Schema::create('docentes', function (Blueprint $table) {
            $table->bigIncrements('id_docente');
        });
        Schema::create('asignacion_asesores', function (Blueprint $table) {
            $table->bigIncrements('id_asignacion');
            $table->unsignedBigInteger('id_docente');
            $table->unsignedBigInteger('id_estudiante');
            $table->unsignedBigInteger('id_modulo');
        });
        Schema::create('expediente_efsrt', function (Blueprint $table) {
            $table->bigIncrements('id_expediente');
            $table->unsignedBigInteger('id_estudiante');
            $table->unsignedBigInteger('id_modulo');
            $table->date('fecha_inicio');
            $table->string('estado_efsrt');
            $table->unsignedInteger('horas_acumuladas')->default(0);
            $table->decimal('nota', 5, 2)->nullable();
        });
        Schema::create('evidencias_efsrt', function (Blueprint $table) {
            $table->bigIncrements('id_evidencia');
            $table->string('tipo_evidencia')->nullable();
            $table->dateTime('created_at')->nullable();
        });
        Schema::create('constancias_emitidas', function (Blueprint $table) {
            $table->bigIncrements('id_constancia');
        });
        Schema::create('empresas_convenio', function (Blueprint $table) {
            $table->bigIncrements('id_empresa');
            $table->string('estado_convenio');
        });
        Schema::create('modulos_profesionales', function (Blueprint $table) {
            $table->bigIncrements('id_modulo');
            $table->string('nombre_modulo');
        });
        Schema::create('proyectos', function (Blueprint $table) {
            $table->bigIncrements('id_proyecto');
            $table->string('estado');
            $table->dateTime('created_at')->nullable();
        });

        $this->schemaPreparado = true;
    }

    protected function tearDown(): void
    {
        if ($this->schemaPreparado) {
            foreach ([
                'usuarios',
                'roles',
                'estudiantes',
                'docentes',
                'asignacion_asesores',
                'expediente_efsrt',
                'evidencias_efsrt',
                'constancias_emitidas',
                'empresas_convenio',
                'modulos_profesionales',
                'proyectos',
            ] as $tabla) {
                Schema::dropIfExists($tabla);
            }
        }

        parent::tearDown();
    }

    public function test_admin_receives_real_institutional_statistics_for_the_selected_year(): void
    {
        $anio = now()->year;

        DB::table('roles')->insert([
            ['id_rol' => 1, 'nombre_rol' => 'Administrador'],
            ['id_rol' => 2, 'nombre_rol' => 'Docente'],
            ['id_rol' => 3, 'nombre_rol' => 'Estudiante'],
        ]);
        DB::table('usuarios')->insert([
            ['id_usuario' => 1, 'id_rol' => 1],
            ['id_usuario' => 2, 'id_rol' => 2],
            ['id_usuario' => 3, 'id_rol' => 3],
        ]);
        DB::table('estudiantes')->insert([
            ['id_estudiante' => 1, 'programa_estudios' => 'Desarrollo de Sistemas'],
            ['id_estudiante' => 2, 'programa_estudios' => 'Desarrollo de Sistemas'],
        ]);
        DB::table('docentes')->insert(['id_docente' => 1]);
        DB::table('asignacion_asesores')->insert([
            ['id_asignacion' => 1, 'id_docente' => 2, 'id_estudiante' => 1, 'id_modulo' => 1],
            ['id_asignacion' => 2, 'id_docente' => 2, 'id_estudiante' => 2, 'id_modulo' => 1],
        ]);
        DB::table('modulos_profesionales')->insert([
            ['id_modulo' => 1, 'nombre_modulo' => 'Módulo de desarrollo'],
            ['id_modulo' => 2, 'nombre_modulo' => 'Módulo de soporte'],
        ]);
        DB::table('expediente_efsrt')->insert([
            [
                'id_estudiante' => 1,
                'id_modulo' => 1,
                'fecha_inicio' => "$anio-03-10",
                'estado_efsrt' => 'Aprobado',
                'horas_acumuladas' => 10,
                'nota' => 15,
            ],
            [
                'id_estudiante' => 2,
                'id_modulo' => 1,
                'fecha_inicio' => "$anio-03-20",
                'estado_efsrt' => 'En proceso',
                'horas_acumuladas' => 20,
                'nota' => 12,
            ],
            [
                'id_estudiante' => 1,
                'id_modulo' => 2,
                'fecha_inicio' => ($anio - 1) . '-02-01',
                'estado_efsrt' => 'Observado',
                'horas_acumuladas' => 5,
                'nota' => null,
            ],
        ]);
        DB::table('evidencias_efsrt')->insert([
            ['id_evidencia' => 1, 'tipo_evidencia' => 'Informe semanal', 'created_at' => "$anio-04-02 10:00:00"],
            ['id_evidencia' => 2, 'tipo_evidencia' => 'Informe final', 'created_at' => ($anio - 1) . '-04-02 10:00:00'],
        ]);
        DB::table('empresas_convenio')->insert([
            ['id_empresa' => 1, 'estado_convenio' => 'Activo'],
            ['id_empresa' => 2, 'estado_convenio' => 'Vencido'],
        ]);
        DB::table('proyectos')->insert([
            ['id_proyecto' => 1, 'estado' => 'En curso', 'created_at' => "$anio-04-02 10:00:00"],
            ['id_proyecto' => 2, 'estado' => 'Finalizado', 'created_at' => ($anio - 1) . '-04-02 10:00:00'],
        ]);

        $usuario = new User();
        $usuario->setAttribute('id_usuario', 1);
        $usuario->setAttribute('id_rol', 1);
        Sanctum::actingAs($usuario);

        $this->getJson("/api/reportes/estadisticas?anio=$anio")
            ->assertOk()
            ->assertJsonPath('total_practicas', 2)
            ->assertJsonPath('mensual.2', 2)
            ->assertJsonPath('total_anterior', 1)
            ->assertJsonPath('horas_formativas', 30)
            ->assertJsonPath('tasa_aprobacion', 50)
            ->assertJsonPath('modulos.0.nombre', 'Módulo de desarrollo')
            ->assertJsonPath('programas.0.programa', 'Desarrollo de Sistemas')
            ->assertJsonPath('sistema.usuarios', 3)
            ->assertJsonPath('sistema.docentes', 1)
            ->assertJsonPath('sistema.estudiantes', 2)
            ->assertJsonPath('sistema.asignaciones', 2)
            ->assertJsonPath('sistema.expedientes', 3)
            ->assertJsonPath('sistema.evidencias', 2)
            ->assertJsonPath('sistema.constancias', 0)
            ->assertJsonPath('sistema.empresas_activas', 1)
            ->assertJsonPath('proyectos_por_estado.0.total', 1)
            ->assertJsonPath('actividad_anual.evidencias', 1)
            ->assertJsonPath('actividad_anual.proyectos', 1)
            ->assertJsonPath('evidencias_por_tipo.0.nombre', 'Informe semanal')
            ->assertJsonPath('evidencias_por_tipo.0.total', 1);
    }

    public function test_non_admin_cannot_access_institutional_statistics(): void
    {
        $usuario = new User();
        $usuario->setAttribute('id_usuario', 2);
        $usuario->setAttribute('id_rol', 2);
        Sanctum::actingAs($usuario);

        $this->getJson('/api/reportes/estadisticas')->assertForbidden();
    }
}

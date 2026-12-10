<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DocenteAsignacionTest extends TestCase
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
            'docentes',
            'estudiantes',
            'asignacion_asesores',
            'expediente_efsrt',
            'modulos_profesionales',
            'empresas_convenio',
        ] as $tabla) {
            Schema::dropIfExists($tabla);
        }

        Schema::create('usuarios', function (Blueprint $table) {
            $table->bigIncrements('id_usuario');
            $table->unsignedBigInteger('id_rol');
            $table->string('nombres')->nullable();
            $table->string('apellidos')->nullable();
            $table->string('dni')->nullable();
            $table->string('correo')->nullable();
            $table->json('preferencias_notificaciones')->nullable();
        });
        Schema::create('docentes', function (Blueprint $table) {
            $table->unsignedBigInteger('id_usuario')->primary();
            $table->string('codigo')->nullable();
            $table->string('departamento')->nullable();
            $table->string('grado')->nullable();
            $table->string('especialidad')->nullable();
            $table->string('condicion')->nullable();
            $table->string('telefono')->nullable();
            $table->unsignedInteger('capacidad')->nullable();
            $table->string('sede')->nullable();
            $table->text('biografia')->nullable();
        });
        Schema::create('estudiantes', function (Blueprint $table) {
            $table->bigIncrements('id_estudiante');
            $table->string('dni')->nullable();
            $table->string('nombres')->nullable();
            $table->string('apellidos')->nullable();
            $table->string('foto_url')->nullable();
            $table->string('programa_estudios')->nullable();
            $table->string('semestre')->nullable();
            $table->string('correo')->nullable();
        });
        Schema::create('modulos_profesionales', function (Blueprint $table) {
            $table->bigIncrements('id_modulo');
            $table->unsignedInteger('numero_modulo');
            $table->string('nombre_modulo');
        });
        Schema::create('empresas_convenio', function (Blueprint $table) {
            $table->bigIncrements('id_empresa');
            $table->string('razon_social');
        });
        Schema::create('asignacion_asesores', function (Blueprint $table) {
            $table->bigIncrements('id_asignacion');
            $table->unsignedBigInteger('id_docente');
            $table->unsignedBigInteger('id_estudiante');
            $table->unsignedBigInteger('id_modulo');
            $table->unsignedBigInteger('id_empresa')->nullable();
            $table->string('periodo_academico');
            $table->timestamps();
            $table->unique(['id_estudiante', 'id_modulo', 'periodo_academico']);
        });
        Schema::create('expediente_efsrt', function (Blueprint $table) {
            $table->bigIncrements('id_expediente');
            $table->unsignedBigInteger('id_estudiante');
            $table->unsignedBigInteger('id_modulo');
            $table->unsignedBigInteger('id_empresa')->nullable();
            $table->string('estado_efsrt');
            $table->unsignedInteger('horas_acumuladas')->default(0);
            $table->date('fecha_inicio')->nullable();
        });

        DB::table('usuarios')->insert([
            [
                'id_usuario' => 1,
                'id_rol' => 1,
                'nombres' => 'Admin',
                'apellidos' => 'Sistema',
                'preferencias_notificaciones' => json_encode([]),
            ],
            [
                'id_usuario' => 2,
                'id_rol' => 2,
                'nombres' => 'Docente',
                'apellidos' => 'Prueba',
                'preferencias_notificaciones' => json_encode(['asignaciones' => false]),
            ],
        ]);
        DB::table('docentes')->insert(['id_usuario' => 2, 'capacidad' => 12]);
        DB::table('estudiantes')->insert([
            ['id_estudiante' => 1],
            ['id_estudiante' => 2],
            ['id_estudiante' => 3],
        ]);
        DB::table('empresas_convenio')->insert([
            'id_empresa' => 9,
            'razon_social' => 'Empresa de Prueba',
        ]);

        $this->schemaPreparado = true;
        Sanctum::actingAs(User::query()->findOrFail(1));
    }

    protected function tearDown(): void
    {
        if ($this->schemaPreparado) {
            foreach ([
                'usuarios',
                'docentes',
                'estudiantes',
                'asignacion_asesores',
                'expediente_efsrt',
                'modulos_profesionales',
                'empresas_convenio',
            ] as $tabla) {
                Schema::dropIfExists($tabla);
            }
        }

        parent::tearDown();
    }

    public function test_new_assignments_keep_existing_history_for_the_same_module_and_period(): void
    {
        $periodo = now()->year . '-I';
        DB::table('asignacion_asesores')->insert([
            [
                'id_docente' => 2,
                'id_estudiante' => 1,
                'id_modulo' => 4,
                'periodo_academico' => $periodo,
            ],
            [
                'id_docente' => 2,
                'id_estudiante' => 3,
                'id_modulo' => 4,
                'periodo_academico' => $periodo,
            ],
        ]);
        DB::table('expediente_efsrt')->insert([
            ['id_estudiante' => 1, 'id_modulo' => 4, 'estado_efsrt' => 'Aprobado'],
            ['id_estudiante' => 3, 'id_modulo' => 4, 'estado_efsrt' => 'En curso'],
        ]);

        $response = $this->postJson('/api/docentes/2/asignar-estudiantes', [
            'estudiantes' => [2],
            'asignaciones' => [
                ['id_estudiante' => 2, 'id_empresa' => 9],
            ],
            'id_modulo' => 4,
            'periodo_academico' => $periodo,
        ]);

        $response->assertOk()
            ->assertJsonPath('total', 1);
        $this->assertDatabaseHas('asignacion_asesores', [
            'id_estudiante' => 1,
            'id_modulo' => 4,
            'periodo_academico' => $periodo,
        ]);
        $this->assertDatabaseHas('asignacion_asesores', [
            'id_estudiante' => 2,
            'id_modulo' => 4,
            'periodo_academico' => $periodo,
            'id_empresa' => 9,
        ]);
        $this->assertDatabaseHas('expediente_efsrt', [
            'id_estudiante' => 2,
            'id_modulo' => 4,
            'id_empresa' => 9,
        ]);
        $this->assertDatabaseHas('asignacion_asesores', [
            'id_estudiante' => 3,
            'id_modulo' => 4,
            'periodo_academico' => $periodo,
        ]);
    }

    public function test_students_with_completed_module_status_cannot_be_assigned_again(): void
    {
        foreach (['Aprobado', 'Completado', 'Verificado', 'Cerrado'] as $index => $estado) {
            $idEstudiante = $index + 1;
            DB::table('expediente_efsrt')->insert([
                'id_estudiante' => $idEstudiante,
                'id_modulo' => 4,
                'estado_efsrt' => $estado,
            ]);

            $this->postJson('/api/docentes/2/asignar-estudiantes', [
                'estudiantes' => [$idEstudiante],
                'id_modulo' => 4,
                'periodo_academico' => now()->year . '-II',
            ])->assertUnprocessable();
        }

        $this->assertDatabaseCount('asignacion_asesores', 0);
    }

    public function test_teacher_profile_returns_each_student_module_and_practice_status(): void
    {
        DB::table('modulos_profesionales')->insert([
            ['id_modulo' => 4, 'numero_modulo' => 1, 'nombre_modulo' => 'Módulo de prueba I'],
            ['id_modulo' => 5, 'numero_modulo' => 2, 'nombre_modulo' => 'Módulo de prueba II'],
        ]);
        DB::table('estudiantes')->where('id_estudiante', 1)->update([
            'dni' => '12345678',
            'nombres' => 'Estudiante',
            'apellidos' => 'Prueba',
            'foto_url' => '/storage/estudiantes/foto.jpg',
        ]);
        DB::table('asignacion_asesores')->insert([
            [
                'id_docente' => 2,
                'id_estudiante' => 1,
                'id_modulo' => 4,
                'id_empresa' => 9,
                'periodo_academico' => now()->year . '-I',
            ],
            [
                'id_docente' => 2,
                'id_estudiante' => 1,
                'id_modulo' => 5,
                'periodo_academico' => now()->year . '-II',
            ],
        ]);
        DB::table('expediente_efsrt')->insert([
            [
                'id_estudiante' => 1,
                'id_modulo' => 4,
                'id_empresa' => 9,
                'estado_efsrt' => 'Aprobado',
                'horas_acumuladas' => 160,
            ],
            [
                'id_estudiante' => 1,
                'id_modulo' => 5,
                'estado_efsrt' => 'En curso',
                'horas_acumuladas' => 40,
            ],
        ]);

        $response = $this->getJson('/api/docentes/2');
        $response->assertOk();

        $alumnos = collect($response->json('alumnos'));
        $this->assertCount(2, $alumnos);
        $moduloCompletado = $alumnos->firstWhere('id_modulo', 4);
        $moduloActivo = $alumnos->firstWhere('id_modulo', 5);

        $this->assertSame('Aprobado', $moduloCompletado['estado_efsrt']);
        $this->assertSame('Módulo de prueba I', $moduloCompletado['modulo_nombre']);
        $this->assertSame(9, $moduloCompletado['id_empresa']);
        $this->assertSame('/storage/estudiantes/foto.jpg', $moduloCompletado['foto_url']);
        $this->assertSame('En curso', $moduloActivo['estado_efsrt']);
        $this->assertSame('Módulo de prueba II', $moduloActivo['modulo_nombre']);
    }
}

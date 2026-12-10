<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ExpedienteCalificacionAdjuntoTest extends TestCase
{
    private bool $schemaPreparado = false;

    protected function setUp(): void
    {
        parent::setUp();

        if (! in_array('sqlite', \PDO::getAvailableDrivers(), true)) {
            $this->markTestSkipped('La extensión pdo_sqlite no está instalada.');
        }

        Schema::dropIfExists('asignacion_asesores');
        Schema::dropIfExists('modulos_profesionales');
        Schema::dropIfExists('estudiantes');
        Schema::dropIfExists('expediente_efsrt');

        Schema::create('estudiantes', function (Blueprint $table) {
            $table->unsignedBigInteger('id_estudiante')->primary();
            $table->string('nombres');
            $table->string('apellidos');
            $table->string('dni')->nullable();
        });

        Schema::create('modulos_profesionales', function (Blueprint $table) {
            $table->unsignedBigInteger('id_modulo')->primary();
            $table->string('nombre');
        });

        Schema::create('asignacion_asesores', function (Blueprint $table) {
            $table->bigIncrements('id_asignacion');
            $table->unsignedBigInteger('id_docente');
            $table->unsignedBigInteger('id_estudiante');
            $table->unsignedBigInteger('id_modulo');
            $table->string('periodo_academico');
        });

        Schema::create('expediente_efsrt', function (Blueprint $table) {
            $table->bigIncrements('id_expediente');
            $table->unsignedBigInteger('id_estudiante');
            $table->unsignedBigInteger('id_modulo');
            $table->decimal('nota', 5, 2)->nullable();
            $table->string('estado_efsrt')->nullable();
            $table->text('detalle_evaluacion')->nullable();
        });
        $this->schemaPreparado = true;

        DB::table('estudiantes')->insert([
            'id_estudiante' => 101,
            'nombres' => 'Ana',
            'apellidos' => 'Rojas',
            'dni' => '12345678',
        ]);
        DB::table('modulos_profesionales')->insert([
            'id_modulo' => 5,
            'nombre' => 'Módulo 1',
        ]);
        DB::table('asignacion_asesores')->insert([
            'id_docente' => 17,
            'id_estudiante' => 101,
            'id_modulo' => 5,
            'periodo_academico' => '2026-I',
        ]);
        DB::table('expediente_efsrt')->insert([
            'id_expediente' => 1,
            'id_estudiante' => 101,
            'id_modulo' => 5,
            'detalle_evaluacion' => json_encode([
                'por_tipo' => [
                    'Bitácora semanal' => ['estado' => 'Conforme'],
                ],
            ]),
        ]);

        $usuario = new User();
        $usuario->setAttribute('id_usuario', 17);
        $usuario->setAttribute('id_rol', 1);
        Sanctum::actingAs($usuario);
    }

    protected function tearDown(): void
    {
        if ($this->schemaPreparado) {
            Schema::dropIfExists('asignacion_asesores');
            Schema::dropIfExists('modulos_profesionales');
            Schema::dropIfExists('estudiantes');
            Schema::dropIfExists('expediente_efsrt');
        }

        parent::tearDown();
    }

    public function test_final_grade_persists_attachment_marker_without_losing_evidence_review(): void
    {
        $rubrica = [
            ['criterio_id' => 1, 'criterio' => 'Cumplimiento', 'nivel' => 4],
        ];

        $this->postJson('/api/efsrt/calificaciones', [
            'id_expediente' => 1,
            'nota' => 16,
            'estado_efsrt' => 'En revisión',
            'detalle_evaluacion' => $rubrica,
            'adjuntar_expediente' => true,
        ])->assertOk()
            ->assertJsonPath('success', true);

        $detalle = json_decode(
            DB::table('expediente_efsrt')
                ->where('id_expediente', 1)
                ->value('detalle_evaluacion'),
            true
        );

        $this->assertTrue($detalle['adjuntado_expediente']);
        $this->assertSame($rubrica, $detalle['evaluacion_final']);
        $this->assertSame(
            ['estado' => 'Conforme'],
            $detalle['por_tipo']['Bitácora semanal']
        );
    }

    public function test_mis_alumnos_exposes_the_persisted_final_grade_marker(): void
    {
        DB::table('expediente_efsrt')
            ->where('id_expediente', 1)
            ->update([
                'nota' => 16,
                'estado_efsrt' => 'En revisión',
                'detalle_evaluacion' => json_encode([
                    'adjuntado_expediente' => true,
                    'evaluacion_final' => [['criterio' => 'Cumplimiento']],
                ]),
            ]);

        $this->getJson('/api/mis-alumnos')
            ->assertOk()
            ->assertJsonPath('data.0.adjuntado_expediente', true)
            ->assertJsonMissingPath('data.0.detalle_evaluacion');
    }

    public function test_evidence_rating_does_not_mark_the_final_grade_as_attached(): void
    {
        $this->postJson('/api/efsrt/calificaciones', [
            'id_expediente' => 1,
            'nota' => 18,
            'detalle_evaluacion' => [
                'tipo_evidencia' => 'Bitácora semanal',
                'estado_revision' => 'Conforme',
                'calificacion' => 18,
            ],
        ])->assertOk();

        $this->getJson('/api/mis-alumnos')
            ->assertOk()
            ->assertJsonPath('data.0.adjuntado_expediente', false);
    }

    public function test_mis_alumnos_recognizes_rubrics_saved_before_the_marker(): void
    {
        DB::table('expediente_efsrt')
            ->where('id_expediente', 1)
            ->update([
                'nota' => 16,
                'detalle_evaluacion' => json_encode([
                    'por_tipo' => [
                        'general' => [
                            [
                                'criterio_id' => 1,
                                'criterio' => 'Cumplimiento',
                                'nivel' => 4,
                            ],
                        ],
                    ],
                ]),
            ]);

        $this->getJson('/api/mis-alumnos')
            ->assertOk()
            ->assertJsonPath('data.0.adjuntado_expediente', true);
    }
}

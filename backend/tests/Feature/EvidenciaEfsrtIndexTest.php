<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class EvidenciaEfsrtIndexTest extends TestCase
{
    private bool $schemaPreparado = false;

    protected function setUp(): void
    {
        parent::setUp();

        if (! in_array('sqlite', \PDO::getAvailableDrivers(), true)) {
            $this->markTestSkipped('La extensión pdo_sqlite no está instalada.');
        }

        config([
            'services.supabase.url' => 'https://supabase.test',
            'services.supabase.bucket' => 'efsrt-test',
            'services.supabase.service_role_key' => 'test-service-role-key',
        ]);
        Http::fake(['*' => Http::response([], 200)]);

        Schema::dropIfExists('evidencias_efsrt');
        Schema::dropIfExists('expediente_efsrt');
        Schema::dropIfExists('asignacion_asesores');
        Schema::dropIfExists('estudiantes');
        Schema::dropIfExists('modulos_profesionales');
        Schema::dropIfExists('usuarios');

        Schema::create('expediente_efsrt', function (Blueprint $table) {
            $table->bigIncrements('id_expediente');
            $table->unsignedBigInteger('id_estudiante');
            $table->unsignedBigInteger('id_modulo');
            $table->unsignedBigInteger('id_docente_asesor')->default(17);
            $table->string('estado_efsrt')->default('No efectuó');
            $table->integer('horas_acumuladas')->default(0);
            $table->boolean('portafolio_fisico_revisado')->default(false);
            $table->timestamps();
        });

        Schema::create('evidencias_efsrt', function (Blueprint $table) {
            $table->bigIncrements('id_evidencia');
            $table->unsignedBigInteger('id_expediente');
            $table->string('tipo_evidencia');
            $table->string('titulo_evidencia')->nullable();
            $table->string('ruta_archivo_o_url');
            $table->timestamp('created_at')->nullable();
        });
        Schema::create('asignacion_asesores', function (Blueprint $table) {
            $table->bigIncrements('id_asignacion');
            $table->unsignedBigInteger('id_docente');
            $table->unsignedBigInteger('id_estudiante');
            $table->unsignedBigInteger('id_modulo');
            $table->string('periodo_academico')->nullable();
        });
        Schema::create('estudiantes', function (Blueprint $table) {
            $table->bigIncrements('id_estudiante');
            $table->string('nombres')->nullable();
            $table->string('apellidos')->nullable();
        });
        Schema::create('modulos_profesionales', function (Blueprint $table) {
            $table->bigIncrements('id_modulo');
        });
        Schema::create('usuarios', function (Blueprint $table) {
            $table->bigIncrements('id_usuario');
            $table->unsignedBigInteger('id_rol');
        });
        $this->schemaPreparado = true;

        DB::table('estudiantes')->insert([
            ['id_estudiante' => 101],
            ['id_estudiante' => 202],
        ]);
        DB::table('modulos_profesionales')->insert([
            ['id_modulo' => 5],
            ['id_modulo' => 6],
        ]);
        DB::table('usuarios')->insert(['id_usuario' => 17, 'id_rol' => 2]);
        DB::table('expediente_efsrt')->insert([
            ['id_expediente' => 1, 'id_estudiante' => 101, 'id_modulo' => 5],
            ['id_expediente' => 2, 'id_estudiante' => 101, 'id_modulo' => 6],
            ['id_expediente' => 3, 'id_estudiante' => 202, 'id_modulo' => 5],
        ]);

        $evidencias = [];
        for ($i = 1; $i <= 12; $i++) {
            $evidencias[] = [
                'id_expediente' => 1,
                'tipo_evidencia' => 'Informe parcial',
                'titulo_evidencia' => 'Informe parcial',
                'ruta_archivo_o_url' => "evidencias/archivo-{$i}.pdf",
            ];
        }
        $evidencias[] = [
            'id_expediente' => 2,
            'tipo_evidencia' => 'Informe final',
            'titulo_evidencia' => 'Informe final',
            'ruta_archivo_o_url' => 'evidencias/otro-modulo.pdf',
        ];
        $evidencias[] = [
            'id_expediente' => 3,
            'tipo_evidencia' => 'Informe final',
            'titulo_evidencia' => 'Informe final',
            'ruta_archivo_o_url' => 'evidencias/otro-estudiante.pdf',
        ];
        DB::table('evidencias_efsrt')->insert($evidencias);

        $usuario = new User();
        $usuario->setAttribute('id_usuario', 17);
        Sanctum::actingAs($usuario);
    }

    protected function tearDown(): void
    {
        if ($this->schemaPreparado) {
            Schema::dropIfExists('evidencias_efsrt');
            Schema::dropIfExists('expediente_efsrt');
            Schema::dropIfExists('asignacion_asesores');
            Schema::dropIfExists('estudiantes');
            Schema::dropIfExists('modulos_profesionales');
            Schema::dropIfExists('usuarios');
        }

        parent::tearDown();
    }

    public function test_filtered_index_returns_all_files_for_only_the_requested_student_and_module(): void
    {
        $this->getJson('/api/evidencias-efsrt?id_estudiante=101&id_modulo=5')
            ->assertOk()
            ->assertJsonCount(12, 'data')
            ->assertJsonMissing(['ruta_archivo_o_url' => 'evidencias/otro-modulo.pdf'])
            ->assertJsonMissing(['ruta_archivo_o_url' => 'evidencias/otro-estudiante.pdf']);
    }

    public function test_index_keeps_pagination_when_no_filter_is_given(): void
    {
        $this->getJson('/api/evidencias-efsrt')
            ->assertOk()
            ->assertJsonPath('data.current_page', 1)
            ->assertJsonCount(10, 'data.data');
    }

    public function test_upload_route_links_each_file_to_its_expediente(): void
    {
        $archivo = UploadedFile::fake()->create('bitacora.pdf', 10, 'application/pdf');

        $respuesta = $this->post(
            '/api/evidencias-efsrt',
            [
                'id_expediente' => 1,
                'tipo_evidencia' => 'Bitácora semanal',
                'titulo_evidencia' => 'Bitácora semana 1',
                'archivos' => [$archivo],
            ],
            ['Accept' => 'application/json']
        )->assertCreated()
            ->assertJsonPath('data.id_expediente', 1)
            ->assertJsonPath('data.titulo_evidencia', 'Bitácora semana 1');

        $ruta = $respuesta->json('data.ruta_archivo_o_url');
        $this->assertDatabaseHas('evidencias_efsrt', [
            'id_expediente' => 1,
            'tipo_evidencia' => 'Bitácora semanal',
            'ruta_archivo_o_url' => $ruta,
        ]);
        $this->assertStringStartsWith(
            'https://supabase.test/storage/v1/object/public/efsrt-test/evidencias_temp/',
            $ruta
        );
        Http::assertSent(fn ($request) =>
            $request->method() === 'POST'
            && str_starts_with(
                $request->url(),
                'https://supabase.test/storage/v1/object/efsrt-test/evidencias_temp/'
            )
        );
    }

    public function test_upload_rejects_an_unsupported_evidence_type_with_validation_error(): void
    {
        $this->postJson('/api/evidencias-efsrt', [
            'id_expediente' => 1,
            'tipo_evidencia' => 'Informe final',
            'archivos' => [UploadedFile::fake()->create('evidencia.pdf', 10, 'application/pdf')],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('tipo_evidencia');
    }

    public function test_activity_photo_evidence_accepts_images_and_rejects_documents(): void
    {
        $this->post(
            '/api/evidencias-efsrt',
            [
                'id_expediente' => 1,
                'tipo_evidencia' => 'Actividades con foto',
                'archivos' => [UploadedFile::fake()->image('actividad.jpg')],
            ],
            ['Accept' => 'application/json']
        )->assertCreated()
            ->assertJsonPath('data.tipo_evidencia', 'Actividades con foto');

        $this->post(
            '/api/evidencias-efsrt',
            [
                'id_expediente' => 1,
                'tipo_evidencia' => 'Actividades con foto',
                'archivos' => [UploadedFile::fake()->create('informe.pdf', 10, 'application/pdf')],
            ],
            ['Accept' => 'application/json']
        )->assertUnprocessable()
            ->assertJsonValidationErrors('archivos.0');
    }

    public function test_upload_creates_missing_expediente_only_for_an_assigned_student_and_module(): void
    {
        DB::table('asignacion_asesores')->insert([
            'id_docente' => 29,
            'id_estudiante' => 202,
            'id_modulo' => 6,
            'periodo_academico' => '2026-II',
        ]);

        $respuesta = $this->post(
            '/api/evidencias-efsrt',
            [
                'id_estudiante' => 202,
                'id_modulo' => 6,
                'tipo_evidencia' => 'Bitácora semanal',
                'archivos' => [UploadedFile::fake()->create('bitacora.pdf', 10, 'application/pdf')],
            ],
            ['Accept' => 'application/json']
        )->assertCreated();

        $idExpediente = $respuesta->json('data.id_expediente');
        $this->assertDatabaseHas('expediente_efsrt', [
            'id_expediente' => $idExpediente,
            'id_estudiante' => 202,
            'id_modulo' => 6,
            'id_docente_asesor' => 29,
            'estado_efsrt' => 'No efectuó',
        ]);
        $this->assertDatabaseHas('evidencias_efsrt', [
            'id_expediente' => $idExpediente,
            'tipo_evidencia' => 'Bitácora semanal',
        ]);

        $segundaRespuesta = $this->post(
            '/api/evidencias-efsrt',
            [
                'id_estudiante' => 202,
                'id_modulo' => 6,
                'tipo_evidencia' => 'Informe parcial',
                'archivos' => [UploadedFile::fake()->create('informe.pdf', 10, 'application/pdf')],
            ],
            ['Accept' => 'application/json']
        )->assertCreated();

        $this->assertSame($idExpediente, $segundaRespuesta->json('data.id_expediente'));
        $this->assertDatabaseCount('expediente_efsrt', 4);
    }

    public function test_upload_does_not_create_an_expediente_without_an_assignment(): void
    {
        $this->postJson('/api/evidencias-efsrt', [
            'id_estudiante' => 202,
            'id_modulo' => 6,
            'tipo_evidencia' => 'Informe parcial',
            'ruta_archivo_o_url' => 'https://example.test/informe.pdf',
        ])->assertUnprocessable()
            ->assertJsonPath(
                'message',
                'No se encontró una asignación activa para crear el expediente del estudiante y módulo seleccionados.'
            );

        $this->assertDatabaseMissing('expediente_efsrt', [
            'id_estudiante' => 202,
            'id_modulo' => 6,
        ]);
    }

    public function test_upload_rejects_an_expediente_that_belongs_to_another_module(): void
    {
        $this->postJson('/api/evidencias-efsrt', [
            'id_expediente' => 1,
            'id_estudiante' => 101,
            'id_modulo' => 6,
            'tipo_evidencia' => 'Informe parcial',
            'ruta_archivo_o_url' => 'https://example.test/informe.pdf',
        ])->assertUnprocessable()
            ->assertJsonPath(
                'message',
                'El expediente no corresponde al estudiante y módulo seleccionados.'
            );
    }

    public function test_portfolio_confirmation_saves_without_a_grade(): void
    {
        $this->postJson('/api/calificaciones-efsrt', [
            'id_expediente' => 1,
            'portafolio_fisico_revisado' => true,
        ])->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('expediente_efsrt', [
            'id_expediente' => 1,
            'portafolio_fisico_revisado' => true,
        ]);
    }
}

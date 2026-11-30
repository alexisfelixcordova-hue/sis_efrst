<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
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

        Schema::dropIfExists('evidencias_efsrt');
        Schema::dropIfExists('expediente_efsrt');

        Schema::create('expediente_efsrt', function (Blueprint $table) {
            $table->bigIncrements('id_expediente');
            $table->unsignedBigInteger('id_estudiante');
            $table->unsignedBigInteger('id_modulo');
            $table->boolean('portafolio_fisico_revisado')->default(false);
        });

        Schema::create('evidencias_efsrt', function (Blueprint $table) {
            $table->bigIncrements('id_evidencia');
            $table->unsignedBigInteger('id_expediente');
            $table->string('tipo_evidencia');
            $table->string('titulo_evidencia')->nullable();
            $table->string('ruta_archivo_o_url');
            $table->timestamp('created_at')->nullable();
        });
        $this->schemaPreparado = true;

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
        Storage::fake('public');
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
        Storage::disk('public')->assertExists($ruta);
    }

    public function test_upload_rejects_an_unsupported_evidence_type_with_validation_error(): void
    {
        $this->postJson('/api/evidencias-efsrt', [
            'id_expediente' => 1,
            'tipo_evidencia' => 'Tipo no registrado',
            'archivos' => [UploadedFile::fake()->create('evidencia.pdf', 10, 'application/pdf')],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('tipo_evidencia');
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

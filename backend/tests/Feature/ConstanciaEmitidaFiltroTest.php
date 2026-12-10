<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\ConstanciaEmitidaController;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ConstanciaEmitidaFiltroTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        if (! in_array('sqlite', \PDO::getAvailableDrivers(), true)) {
            $this->markTestSkipped('La extensión pdo_sqlite no está instalada.');
        }

        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
        ]);
        DB::purge('sqlite');

        Schema::create('estudiantes', function (Blueprint $table) {
            $table->bigIncrements('id_estudiante');
            $table->string('dni')->nullable();
            $table->string('nombres')->nullable();
            $table->string('apellidos')->nullable();
            $table->string('programa_estudios')->nullable();
        });
        Schema::create('expediente_efsrt', function (Blueprint $table) {
            $table->bigIncrements('id_expediente');
            $table->unsignedBigInteger('id_estudiante');
            $table->unsignedBigInteger('id_modulo');
            $table->unsignedInteger('horas_acumuladas')->default(0);
            $table->unsignedInteger('horas_requeridas')->default(160);
        });
        Schema::create('constancias_emitidas', function (Blueprint $table) {
            $table->bigIncrements('id_constancia');
            $table->unsignedBigInteger('id_estudiante');
            $table->unsignedBigInteger('id_modulo');
            $table->unsignedBigInteger('id_expediente')->nullable();
            $table->string('codigo_documento')->nullable();
            $table->date('fecha_emision')->nullable();
        });

        DB::table('estudiantes')->insert([
            ['id_estudiante' => 1, 'nombres' => 'Cumple', 'apellidos' => 'Exacto'],
            ['id_estudiante' => 2, 'nombres' => 'Incompleto', 'apellidos' => ''],
            ['id_estudiante' => 3, 'nombres' => 'Cumple', 'apellidos' => 'Meta Mayor'],
            ['id_estudiante' => 4, 'nombres' => 'No cumple', 'apellidos' => 'Meta Mayor'],
            ['id_estudiante' => 5, 'nombres' => 'Constancia', 'apellidos' => 'Emitida'],
        ]);
        DB::table('expediente_efsrt')->insert([
            ['id_estudiante' => 1, 'id_modulo' => 1, 'horas_acumuladas' => 160, 'horas_requeridas' => 160],
            ['id_estudiante' => 2, 'id_modulo' => 1, 'horas_acumuladas' => 159, 'horas_requeridas' => 160],
            ['id_estudiante' => 3, 'id_modulo' => 2, 'horas_acumuladas' => 200, 'horas_requeridas' => 200],
            ['id_estudiante' => 4, 'id_modulo' => 2, 'horas_acumuladas' => 180, 'horas_requeridas' => 200],
            ['id_estudiante' => 5, 'id_modulo' => 3, 'horas_acumuladas' => 0, 'horas_requeridas' => 160],
        ]);
        DB::table('constancias_emitidas')->insert([
            [
                'id_estudiante' => 5,
                'id_modulo' => 99,
                'id_expediente' => 5,
                'codigo_documento' => 'CONST-EFSRT-TEST',
            ],
        ]);
    }

    public function test_completed_filter_only_returns_modules_that_meet_their_requirements_or_have_a_certificate(): void
    {
        $request = Request::create('/api/constancias-efsrt?completados=true', 'GET');
        $request->setContainer($this->app);

        $response = app(ConstanciaEmitidaController::class)->index($request);
        $estudianteIds = array_map(
            static fn (array $registro): int => (int) $registro['id_estudiante'],
            $response->getData(true)
        );
        sort($estudianteIds);

        $this->assertSame([1, 3, 5], $estudianteIds);
    }

    public function test_detail_finds_an_existing_certificate_through_its_expediente_link(): void
    {
        $request = Request::create(
            '/api/constancias-efsrt/detalle/5/3?id_expediente=5',
            'GET'
        );
        $request->setContainer($this->app);

        $response = app(ConstanciaEmitidaController::class)->detalle($request, 5, 3);
        $data = $response->getData(true)['data'];

        $this->assertSame(5, $data['id_expediente']);
        $this->assertSame('CONST-EFSRT-TEST', $data['codigo_documento']);
    }
}

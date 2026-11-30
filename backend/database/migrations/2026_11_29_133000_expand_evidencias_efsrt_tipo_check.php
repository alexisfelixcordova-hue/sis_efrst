<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const TIPOS_EVIDENCIA = [
        'Ficha Asistencia',
        'Informe Semanal',
        'Evaluación Empresa',
        'Enlace Repositorio Web',
        'Bitácora semanal',
        'Informe parcial',
        'Informe final',
    ];

    private const TIPOS_LEGACY = [
        'Ficha Asistencia',
        'Informe Semanal',
        'Evaluación Empresa',
        'Enlace Repositorio Web',
    ];

    public function up(): void
    {
        $this->actualizarRestriccion(self::TIPOS_EVIDENCIA);
    }

    public function down(): void
    {
        $this->actualizarRestriccion(self::TIPOS_LEGACY);
    }

    private function actualizarRestriccion(array $tipos): void
    {
        if (!Schema::hasTable('evidencias_efsrt') || DB::getDriverName() !== 'pgsql') {
            return;
        }

        $valores = implode(
            ', ',
            array_map(
                static fn (string $tipo): string => "'" . str_replace("'", "''", $tipo) . "'",
                $tipos
            )
        );

        DB::statement(
            'ALTER TABLE evidencias_efsrt DROP CONSTRAINT IF EXISTS evidencias_efsrt_tipo_evidencia_check'
        );
        DB::statement(
            "ALTER TABLE evidencias_efsrt ADD CONSTRAINT evidencias_efsrt_tipo_evidencia_check CHECK (tipo_evidencia IN ({$valores}))"
        );
    }
};

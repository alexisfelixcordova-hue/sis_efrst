<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('expediente_efsrt') || ! Schema::hasTable('constancias_emitidas')) {
            return;
        }

        if (! Schema::hasColumn('expediente_efsrt', 'nota')) {
            Schema::table('expediente_efsrt', function (Blueprint $table) {
                $table->decimal('nota', 5, 2)->nullable();
            });
        }

        if (! Schema::hasColumn('constancias_emitidas', 'id_expediente')) {
            Schema::table('constancias_emitidas', function (Blueprint $table) {
                $table->unsignedBigInteger('id_expediente')->nullable();
                $table->foreign('id_expediente')
                    ->references('id_expediente')
                    ->on('expediente_efsrt')
                    ->nullOnDelete();
            });
        }

        if (
            Schema::hasColumn('constancias_emitidas', 'id_expediente')
            && Schema::hasColumn('constancias_emitidas', 'id_constancia')
            && Schema::hasColumn('constancias_emitidas', 'id_estudiante')
            && Schema::hasColumn('constancias_emitidas', 'id_modulo')
            && Schema::hasColumn('expediente_efsrt', 'id_expediente')
            && Schema::hasColumn('expediente_efsrt', 'id_estudiante')
            && Schema::hasColumn('expediente_efsrt', 'id_modulo')
        ) {
            $constancias = DB::table('constancias_emitidas')
                ->whereNull('id_expediente')
                ->get(['id_constancia', 'id_estudiante', 'id_modulo']);

            foreach ($constancias as $constancia) {
                $idExpediente = DB::table('expediente_efsrt')
                    ->where('id_estudiante', $constancia->id_estudiante)
                    ->where('id_modulo', $constancia->id_modulo)
                    ->orderByDesc('id_expediente')
                    ->value('id_expediente');

                if ($idExpediente) {
                    DB::table('constancias_emitidas')
                        ->where('id_constancia', $constancia->id_constancia)
                        ->update(['id_expediente' => $idExpediente]);
                }
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('constancias_emitidas') && Schema::hasColumn('constancias_emitidas', 'id_expediente')) {
            Schema::table('constancias_emitidas', function (Blueprint $table) {
                $table->dropForeign(['id_expediente']);
                $table->dropColumn('id_expediente');
            });
        }

        if (Schema::hasTable('expediente_efsrt') && Schema::hasColumn('expediente_efsrt', 'nota')) {
            Schema::table('expediente_efsrt', function (Blueprint $table) {
                $table->dropColumn('nota');
            });
        }
    }
};

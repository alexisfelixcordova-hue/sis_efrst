<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (
            Schema::hasTable('expediente_efsrt')
            && !Schema::hasColumn('expediente_efsrt', 'detalle_evaluacion')
        ) {
            Schema::table('expediente_efsrt', function (Blueprint $table) {
                $table->json('detalle_evaluacion')->nullable();
            });
        }
    }

    public function down(): void
    {
        if (
            Schema::hasTable('expediente_efsrt')
            && Schema::hasColumn('expediente_efsrt', 'detalle_evaluacion')
        ) {
            Schema::table('expediente_efsrt', function (Blueprint $table) {
                $table->dropColumn('detalle_evaluacion');
            });
        }
    }
};

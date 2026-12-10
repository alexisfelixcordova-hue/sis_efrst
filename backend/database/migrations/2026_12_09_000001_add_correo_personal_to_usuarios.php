<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('usuarios') && !Schema::hasColumn('usuarios', 'correo_personal')) {
            Schema::table('usuarios', function (Blueprint $table) {
                $table->string('correo_personal', 150)->nullable()->after('correo');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('usuarios') && Schema::hasColumn('usuarios', 'correo_personal')) {
            Schema::table('usuarios', function (Blueprint $table) {
                $table->dropColumn('correo_personal');
            });
        }
    }
};

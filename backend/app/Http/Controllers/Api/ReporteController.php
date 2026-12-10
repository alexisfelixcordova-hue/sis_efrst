<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class ReporteController extends Controller
{
    public function estadisticas(Request $request)
    {
        if ((int) ($request->user()?->id_rol ?? 0) !== 1) {
            return response()->json([
                'success' => false,
                'message' => 'Las estadísticas institucionales son exclusivas del Administrador.',
            ], 403);
        }

        $validated = $request->validate([
            'anio' => ['sometimes', 'integer', 'min:2000', 'max:' . (now()->year + 1)],
        ]);
        $anio = (int) ($validated['anio'] ?? now()->year);
        $tablaBase = $this->primeraTabla(['expediente_efsrt', 'asignacion_asesores']);
        $colFecha = $tablaBase
            ? $this->primeraColumna($tablaBase, ['fecha_inicio', 'created_at', 'updated_at'])
            : null;

        $mensual = $tablaBase && $colFecha
            ? $this->serieMensual($tablaBase, $colFecha, $anio)
            : array_fill(0, 12, 0);
        $mensualAnterior = $tablaBase && $colFecha
            ? $this->serieMensual($tablaBase, $colFecha, $anio - 1)
            : array_fill(0, 12, 0);
        $anual = [];

        for ($periodo = $anio - 3; $periodo <= $anio; $periodo++) {
            $anual[] = [
                'anio' => $periodo,
                'total' => $tablaBase && $colFecha
                    ? $this->conteoPorAnio($tablaBase, $colFecha, $periodo)
                    : 0,
            ];
        }

        $totalPracticas = array_sum($mensual);
        $totalAnterior = array_sum($mensualAnterior);
        $horasFormativas = null;
        $tasaAprobacion = null;
        $modulos = [];
        $programas = [];
        $expedientesPorEstado = [];

        if ($tablaBase && Schema::hasColumn($tablaBase, 'horas_acumuladas')) {
            $consultaHoras = DB::table($tablaBase);
            if ($colFecha) {
                $consultaHoras->whereYear($colFecha, $anio);
            }
            $horasFormativas = (int) $consultaHoras->sum('horas_acumuladas');
        }

        $colNota = $tablaBase
            ? $this->primeraColumna($tablaBase, ['nota', 'promedio', 'calificacion'])
            : null;
        if ($colNota) {
            $consultaNotas = DB::table($tablaBase)->whereNotNull($colNota);
            $consultaAprobados = DB::table($tablaBase)
                ->whereNotNull($colNota)
                ->where($colNota, '>=', 13);
            if ($colFecha) {
                $consultaNotas->whereYear($colFecha, $anio);
                $consultaAprobados->whereYear($colFecha, $anio);
            }
            $notas = (int) $consultaNotas->count();
            if ($notas > 0) {
                $tasaAprobacion = (int) round(
                    ((int) $consultaAprobados->count() / $notas) * 100
                );
            }
        }

        if (
            $tablaBase &&
            Schema::hasTable('modulos_profesionales') &&
            Schema::hasColumn($tablaBase, 'id_modulo') &&
            Schema::hasColumn('modulos_profesionales', 'id_modulo')
        ) {
            $consultaModulos = DB::table("$tablaBase as e")
                ->join('modulos_profesionales as m', 'm.id_modulo', '=', 'e.id_modulo')
                ->select('m.nombre_modulo as nombre')
                ->selectRaw('COUNT(*) as total')
                ->groupBy('m.id_modulo', 'm.nombre_modulo')
                ->orderByDesc('total');
            if ($colFecha) {
                $consultaModulos->whereYear("e.$colFecha", $anio);
            }
            $modulos = $consultaModulos->get();
        }

        if (
            $tablaBase &&
            Schema::hasTable('estudiantes') &&
            Schema::hasColumn('estudiantes', 'id_estudiante') &&
            Schema::hasColumn($tablaBase, 'id_estudiante')
        ) {
            $colPrograma = $this->primeraColumna('estudiantes', [
                'programa_estudios',
                'carrera',
                'programa',
            ]);
            if ($colPrograma) {
                $consultaProgramas = DB::table("$tablaBase as e")
                    ->join('estudiantes as s', 's.id_estudiante', '=', 'e.id_estudiante')
                    ->selectRaw("COALESCE(NULLIF(TRIM(s.$colPrograma), ''), 'Sin programa registrado') as programa, COUNT(*) as total")
                    ->groupBy('programa')
                    ->orderByDesc('total');
                if ($colFecha) {
                    $consultaProgramas->whereYear("e.$colFecha", $anio);
                }
                $programas = $consultaProgramas->get();
            }
        }

        if ($tablaBase && Schema::hasColumn($tablaBase, 'estado_efsrt')) {
            $consultaEstados = DB::table($tablaBase)
                ->select('estado_efsrt as estado')
                ->selectRaw('COUNT(*) as total')
                ->groupBy('estado_efsrt')
                ->orderByDesc('total');
            if ($colFecha) {
                $consultaEstados->whereYear($colFecha, $anio);
            }
            $expedientesPorEstado = $consultaEstados->get();
        }

        $usuariosPorRol = [];
        if (Schema::hasTable('usuarios') && Schema::hasColumn('usuarios', 'id_rol')) {
            $consultaRoles = DB::table('usuarios as u');
            if (
                Schema::hasTable('roles') &&
                Schema::hasColumn('roles', 'id_rol') &&
                Schema::hasColumn('roles', 'nombre_rol')
            ) {
                $usuariosPorRol = $consultaRoles
                    ->leftJoin('roles as r', 'r.id_rol', '=', 'u.id_rol')
                    ->select('u.id_rol as rol_id', 'r.nombre_rol as nombre')
                    ->selectRaw('COUNT(*) as total')
                    ->groupBy('u.id_rol', 'r.nombre_rol')
                    ->orderBy('u.id_rol')
                    ->get();
            } else {
                $usuariosPorRol = $consultaRoles
                    ->select('u.id_rol as rol_id')
                    ->selectRaw('COUNT(*) as total')
                    ->groupBy('u.id_rol')
                    ->orderBy('u.id_rol')
                    ->get();
            }
        }

        $empresas = $this->conteoTabla('empresas_convenio');
        $empresasActivas = $empresas;
        if (Schema::hasTable('empresas_convenio') && Schema::hasColumn('empresas_convenio', 'estado_convenio')) {
            $empresasActivas = (int) DB::table('empresas_convenio')
                ->where('estado_convenio', 'Activo')
                ->count();
        }

        $proyectosPorEstado = [];
        if (Schema::hasTable('proyectos') && Schema::hasColumn('proyectos', 'estado')) {
            $consultaProyectos = DB::table('proyectos')
                ->select('estado')
                ->selectRaw('COUNT(*) as total')
                ->groupBy('estado')
                ->orderByDesc('total');
            $fechaProyecto = $this->primeraColumna('proyectos', ['created_at', 'fecha_inicio', 'fecha_creacion']);
            if ($fechaProyecto) {
                $consultaProyectos->whereYear($fechaProyecto, $anio);
            }
            $proyectosPorEstado = $consultaProyectos->get();
        }

        $usuariosPorEstado = $this->distribucion('usuarios', 'estado_cuenta');
        $empresasPorEstado = $this->distribucion('empresas_convenio', 'estado_convenio', $anio);
        $evidenciasPorTipo = $this->distribucion('evidencias_efsrt', 'tipo_evidencia', $anio);
        $constanciasPorTipo = $this->distribucion('constancias_emitidas', 'tipo_emision', $anio);

        $docentes = Schema::hasTable('docentes')
            ? $this->conteoTabla('docentes')
            : $this->conteoUsuariosPorRol(2);
        $actividadAnual = [
            'usuarios' => $this->conteoEnAnio('usuarios', $anio),
            'estudiantes' => $this->conteoEnAnio('estudiantes', $anio),
            'asignaciones' => $this->conteoEnAnio('asignacion_asesores', $anio),
            'expedientes' => $tablaBase && $colFecha
                ? $this->conteoPorAnio($tablaBase, $colFecha, $anio)
                : null,
            'evidencias' => $this->conteoEnAnio('evidencias_efsrt', $anio),
            'constancias' => $this->conteoEnAnio('constancias_emitidas', $anio, ['fecha_emision', 'created_at']),
            'empresas' => $this->conteoEnAnio('empresas_convenio', $anio),
            'proyectos' => $this->conteoEnAnio('proyectos', $anio),
        ];

        return response()->json([
            'anio' => $anio,
            'mensual' => $mensual,
            'mensual_anterior' => $mensualAnterior,
            'anual' => $anual,
            'total_practicas' => $totalPracticas,
            'total_anterior' => $totalAnterior,
            'horas_formativas' => $horasFormativas,
            'tasa_aprobacion' => $tasaAprobacion,
            'actividad_anual' => $actividadAnual,
            'empresas_convenio' => $empresas,
            'modulos' => $modulos,
            'programas' => $programas,
            'expedientes_por_estado' => $expedientesPorEstado,
            'proyectos_por_estado' => $proyectosPorEstado,
            'usuarios_por_rol' => $usuariosPorRol,
            'usuarios_por_estado' => $usuariosPorEstado,
            'empresas_por_estado' => $empresasPorEstado,
            'evidencias_por_tipo' => $evidenciasPorTipo,
            'constancias_por_tipo' => $constanciasPorTipo,
            'sistema' => [
                'usuarios' => $this->conteoTabla('usuarios'),
                'administradores' => $this->conteoUsuariosPorRol(1),
                'docentes' => $docentes,
                'estudiantes' => $this->conteoTabla('estudiantes'),
                'asignaciones' => $this->conteoTabla('asignacion_asesores'),
                'expedientes' => $this->conteoTabla('expediente_efsrt'),
                'evidencias' => $this->conteoTabla('evidencias_efsrt'),
                'constancias' => $this->conteoTabla('constancias_emitidas'),
                'empresas' => $empresas,
                'empresas_activas' => $empresasActivas,
                'modulos' => $this->conteoTabla('modulos_profesionales'),
                'proyectos' => $this->conteoTabla('proyectos'),
            ],
        ]);
    }

    private function primeraTabla(array $tablas): ?string
    {
        foreach ($tablas as $tabla) {
            if (Schema::hasTable($tabla)) {
                return $tabla;
            }
        }

        return null;
    }

    private function primeraColumna(string $tabla, array $columnas): ?string
    {
        foreach ($columnas as $columna) {
            if (Schema::hasColumn($tabla, $columna)) {
                return $columna;
            }
        }

        return null;
    }

    private function expresionMes(string $columna): string
    {
        $driver = DB::connection()->getDriverName();

        if ($driver === 'sqlite') {
            return "CAST(strftime('%m', \"$columna\") AS INTEGER)";
        }
        if ($driver === 'mysql') {
            return "MONTH(`$columna`)";
        }

        return "CAST(EXTRACT(MONTH FROM \"$columna\") AS INTEGER)";
    }

    private function serieMensual(string $tabla, string $columnaFecha, int $anio): array
    {
        $serie = array_fill(0, 12, 0);
        $rows = DB::table($tabla)
            ->whereYear($columnaFecha, $anio)
            ->selectRaw($this->expresionMes($columnaFecha) . ' as mes, COUNT(*) as total')
            ->groupBy('mes')
            ->get();

        foreach ($rows as $row) {
            $indice = (int) $row->mes - 1;
            if ($indice >= 0 && $indice < 12) {
                $serie[$indice] = (int) $row->total;
            }
        }

        return $serie;
    }

    private function conteoPorAnio(string $tabla, string $columna, int $anio): int
    {
        return (int) DB::table($tabla)->whereYear($columna, $anio)->count();
    }

    private function conteoTabla(string $tabla): int
    {
        return Schema::hasTable($tabla) ? (int) DB::table($tabla)->count() : 0;
    }

    private function conteoUsuariosPorRol(int $rolId): int
    {
        if (!Schema::hasTable('usuarios') || !Schema::hasColumn('usuarios', 'id_rol')) {
            return 0;
        }

        return (int) DB::table('usuarios')->where('id_rol', $rolId)->count();
    }

    private function distribucion(string $tabla, string $columna, ?int $anio = null): array
    {
        if (!Schema::hasTable($tabla) || !Schema::hasColumn($tabla, $columna)) {
            return [];
        }

        $consulta = DB::table($tabla)
            ->select("$columna as nombre")
            ->selectRaw('COUNT(*) as total')
            ->groupBy($columna)
            ->orderByDesc('total');
        if ($anio !== null) {
            $columnaFecha = $this->primeraColumna($tabla, [
                'fecha_emision',
                'fecha_registro',
                'fecha_creacion',
                'created_at',
            ]);
            if ($columnaFecha) {
                $consulta->whereYear($columnaFecha, $anio);
            }
        }

        return $consulta->get()->all();
    }

    private function conteoEnAnio(string $tabla, int $anio, array $columnasFecha = ['created_at']): ?int
    {
        if (!Schema::hasTable($tabla)) {
            return 0;
        }

        $columnaFecha = $this->primeraColumna($tabla, $columnasFecha);
        if (!$columnaFecha) {
            return null;
        }

        return (int) DB::table($tabla)->whereYear($columnaFecha, $anio)->count();
    }
}

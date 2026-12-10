<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ConstanciaEmitida;
use App\Models\User;
use App\Support\NotificadorEfsrt;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class ConstanciaEmitidaController extends Controller
{
    public function detalle(Request $request, $idEstudiante, $idModulo)
    {
        $filters = $request->validate([
            'id_expediente' => 'sometimes|integer|min:1',
        ]);

        $estudiante = DB::table('estudiantes')
            ->where('id_estudiante', (int) $idEstudiante)
            ->first();

        if (!$estudiante) {
            return response()->json([
                'success' => false,
                'message' => 'Estudiante no encontrado.',
            ], 404);
        }

        $expedienteQuery = DB::table('expediente_efsrt')
            ->where('id_estudiante', (int) $idEstudiante)
            ->where('id_modulo', (int) $idModulo);
        if (isset($filters['id_expediente'])) {
            $expedienteQuery->where('id_expediente', $filters['id_expediente']);
        }
        $expediente = $expedienteQuery
            ->orderByDesc('id_expediente')
            ->first();

        $constancia = null;
        if (
            $expediente
            && Schema::hasColumn('constancias_emitidas', 'id_expediente')
        ) {
            $constancia = DB::table('constancias_emitidas')
                ->where('id_estudiante', (int) $idEstudiante)
                ->where('id_expediente', $expediente->id_expediente)
                ->orderByDesc('id_constancia')
                ->first();
        }
        if (!$constancia) {
            $constanciaQuery = DB::table('constancias_emitidas')
                ->where('id_estudiante', (int) $idEstudiante)
                ->where('id_modulo', (int) $idModulo);
            if (
                isset($filters['id_expediente'])
                && Schema::hasColumn('constancias_emitidas', 'id_expediente')
            ) {
                $constanciaQuery->whereNull('id_expediente');
            }
            $constancia = $constanciaQuery
                ->orderByDesc('id_constancia')
                ->first();
        }

        $modulo = null;
        if (Schema::hasTable('modulos_profesionales')) {
            $modulo = DB::table('modulos_profesionales')
                ->where('id_modulo', (int) $idModulo)
                ->first();
        }

        $empresa = null;
        $representante = null;
        if ($expediente && Schema::hasColumn('expediente_efsrt', 'id_empresa') && $expediente->id_empresa) {
            $empresa = DB::table('empresas_convenio')
                ->where('id_empresa', $expediente->id_empresa)
                ->first();

            if (Schema::hasTable('empresa_representantes')) {
                $representanteId = Schema::hasColumn('expediente_efsrt', 'id_representante_empresa')
                    ? ($expediente->id_representante_empresa ?? null)
                    : null;
                if (Schema::hasColumn('empresas_convenio', 'id_representante_empresa')) {
                    $representanteId = $representanteId
                        ?: ($empresa->id_representante_empresa ?? null);
                }
                if ($representanteId) {
                    $representante = DB::table('empresa_representantes')
                        ->where('id_representante_empresa', $representanteId)
                        ->first();
                }
            }
        }

        $asesor = null;
        if ($expediente && Schema::hasColumn('expediente_efsrt', 'id_docente_asesor') && $expediente->id_docente_asesor) {
            $asesor = DB::table('usuarios')
                ->where('id_usuario', $expediente->id_docente_asesor)
                ->first();
        }

        $horas = (int) ($expediente->horas_acumuladas ?? 0);
        $horasRequeridas = max(160, (int) ($modulo->horas_requeridas ?? 160));
        $nota = null;
        foreach (['nota', 'calificacion'] as $columna) {
            if ($expediente && Schema::hasColumn('expediente_efsrt', $columna) && is_numeric($expediente->{$columna})) {
                $nota = (float) $expediente->{$columna};
                break;
            }
        }

        $apellidos = trim((string) ($estudiante->apellidos ?? ''));
        $nombres = trim((string) ($estudiante->nombres ?? ''));

        return response()->json([
            'success' => true,
            'data' => [
                'id_estudiante' => (int) $idEstudiante,
                'id_expediente' => $expediente->id_expediente ?? null,
                'dni' => $estudiante->dni ?? '',
                'nombres' => $nombres,
                'apellidos' => $apellidos,
                'nombre' => trim($apellidos . ', ' . $nombres, ', '),
                'correo' => $estudiante->correo ?? '',
                'telefono' => $estudiante->telefono ?? '',
                'direccion_estudiante' => $estudiante->direccion ?? '',
                'programa_estudios' => $estudiante->programa_estudios ?? 'Diseño y Programación Web',
                'semestre' => $estudiante->semestre ?? '',
                'id_modulo' => (int) $idModulo,
                'numero_modulo' => $modulo->numero_modulo ?? (int) $idModulo,
                'nombre_modulo' => $modulo->nombre_modulo ?? match ((int) $idModulo) {
                    1 => 'MÓDULO I',
                    2 => 'MÓDULO II',
                    3 => 'MÓDULO III',
                    default => 'MÓDULO EFSRT',
                },
                'horas_acumuladas' => $horas,
                'horas_requeridas' => $horasRequeridas,
                'nota' => $nota,
                'fecha_inicio' => $expediente->fecha_inicio ?? null,
                'fecha_fin' => $expediente->fecha_fin ?? $expediente->fecha_validacion ?? null,
                'fecha_validacion' => $expediente->fecha_validacion ?? null,
                'estado_efsrt' => $expediente->estado_efsrt ?? $expediente->estado ?? null,
                'observaciones' => $expediente->observaciones ?? null,
                'empresa' => [
                    'razon_social' => $empresa->razon_social ?? 'Empresa formadora asignada',
                    'ruc' => $empresa->ruc ?? '',
                    'direccion' => $empresa->direccion ?? '',
                    'ubicacion' => $empresa
                        ? implode(', ', array_filter([
                            $empresa->distrito ?? null,
                            $empresa->provincia ?? null,
                            $empresa->departamento ?? null,
                        ], fn ($parte) => is_string($parte) && trim($parte) !== ''))
                        : '',
                    'area' => $expediente->area_empresa ?? $expediente->area ?? '',
                    'representante' => $representante->nombre ?? $empresa->supervisor_empresa_nombre ?? '',
                    'cargo_representante' => $representante->cargo ?? $empresa->supervisor_empresa_cargo ?? '',
                ],
                'asesor' => $asesor
                    ? trim(($asesor->nombres ?? '') . ' ' . ($asesor->apellidos ?? ''))
                    : 'Docente asesor EFSRT',
                'codigo_documento' => $constancia->codigo_documento ?? null,
                'fecha_emision' => $constancia->fecha_emision ?? null,
            ],
        ], 200);
    }

    public function index(Request $request)
    {
        $filters = $request->validate([
            'id_estudiante' => 'sometimes|integer|min:1',
            'id_modulo' => 'sometimes|integer|min:1',
            'completados' => 'sometimes|boolean',
        ]);

        $tieneVinculoExpediente = Schema::hasColumn('constancias_emitidas', 'id_expediente')
            && Schema::hasColumn('expediente_efsrt', 'id_expediente');
        $tieneModuloConstancia = Schema::hasColumn('constancias_emitidas', 'id_modulo')
            && Schema::hasColumn('expediente_efsrt', 'id_modulo');

        $query = DB::table('estudiantes as e')
            ->leftJoin('expediente_efsrt as exp', function ($join) {
                $join->on('e.id_estudiante', '=', 'exp.id_estudiante');
            })
            ->leftJoin('constancias_emitidas as c', function ($join) use ($tieneVinculoExpediente, $tieneModuloConstancia) {
                $join->on('e.id_estudiante', '=', 'c.id_estudiante');

                if ($tieneVinculoExpediente) {
                    $join->where(function ($relacion) use ($tieneModuloConstancia) {
                        $relacion->whereColumn('c.id_expediente', 'exp.id_expediente');
                        if ($tieneModuloConstancia) {
                            $relacion->orWhere(function ($legada) {
                                $legada->whereNull('c.id_expediente')
                                    ->whereColumn('c.id_modulo', 'exp.id_modulo');
                            });
                        }
                    });
                } elseif ($tieneModuloConstancia) {
                    $join->on('c.id_modulo', '=', 'exp.id_modulo');
                }
            });

        if (isset($filters['id_estudiante'])) {
            $query->where('e.id_estudiante', $filters['id_estudiante']);
        }
        if (
            isset($filters['id_modulo'])
            && Schema::hasColumn('expediente_efsrt', 'id_modulo')
        ) {
            $query->where('exp.id_modulo', $filters['id_modulo']);
        }
        if ($filters['completados'] ?? false) {
            $tieneHoras = Schema::hasColumn('expediente_efsrt', 'horas_acumuladas');
            $tieneHorasRequeridas = Schema::hasColumn('expediente_efsrt', 'horas_requeridas');
            $query->where(function ($completados) use ($tieneHoras, $tieneHorasRequeridas) {
                $completados
                    ->whereNotNull('c.id_constancia')
                    ->orWhere(function ($emitida) {
                        $emitida
                            ->whereNotNull('c.codigo_documento')
                            ->where('c.codigo_documento', '<>', '');
                    });

                if (!$tieneHoras) {
                    return;
                }
                if ($tieneHorasRequeridas) {
                    $completados->orWhereRaw(
                        'COALESCE(exp.horas_acumuladas, 0) >= CASE WHEN COALESCE(exp.horas_requeridas, 160) < 160 THEN 160 ELSE COALESCE(exp.horas_requeridas, 160) END'
                    );
                } else {
                    $completados->orWhere('exp.horas_acumuladas', '>=', 160);
                }
            });
        }

        $select = [
            'e.id_estudiante',
            'e.dni',
            'e.nombres',
            'e.apellidos',
            'exp.id_expediente',
            'c.id_constancia',
            'c.codigo_documento',
            'c.fecha_emision',
        ];

        $select[] = Schema::hasColumn('estudiantes', 'programa_estudios')
            ? 'e.programa_estudios'
            : DB::raw("'Diseño y Programación Web' as programa_estudios");

        $select[] = Schema::hasColumn('expediente_efsrt', 'id_modulo')
            ? 'exp.id_modulo'
            : DB::raw('1 as id_modulo');

        $select[] = Schema::hasColumn('expediente_efsrt', 'horas_acumuladas')
            ? 'exp.horas_acumuladas'
            : DB::raw('0 as horas_acumuladas');

        $select[] = Schema::hasColumn('expediente_efsrt', 'horas_requeridas')
            ? 'exp.horas_requeridas'
            : DB::raw('160 as horas_requeridas');

        $select[] = Schema::hasColumn('expediente_efsrt', 'estado')
            ? 'exp.estado as estado_expediente'
            : DB::raw('null as estado_expediente');

        $select[] = Schema::hasColumn('expediente_efsrt', 'nota')
            ? 'exp.nota'
            : DB::raw('null as nota');

        $select[] = Schema::hasColumn('expediente_efsrt', 'verificado_docente')
            ? 'exp.verificado_docente'
            : DB::raw('0 as verificado_docente');

        $select[] = Schema::hasColumn('expediente_efsrt', 'portafolio_fisico_revisado')
            ? 'exp.portafolio_fisico_revisado'
            : DB::raw('0 as portafolio_fisico_revisado');

        if (Schema::hasColumn('expediente_efsrt', 'id_empresa') && Schema::hasTable('empresas_convenio')) {
            $query->leftJoin('empresas_convenio as emp', 'exp.id_empresa', '=', 'emp.id_empresa');
            $select[] = Schema::hasColumn('empresas_convenio', 'razon_social')
                ? DB::raw("COALESCE(emp.razon_social, 'Empresa formadora asignada') as empresa_nombre")
                : DB::raw("'Empresa formadora asignada' as empresa_nombre");
        } else {
            $select[] = DB::raw("'Empresa formadora asignada' as empresa_nombre");
        }

        if (Schema::hasColumn('expediente_efsrt', 'id_docente_asesor') && Schema::hasTable('usuarios')) {
            $query->leftJoin('usuarios as doc', 'exp.id_docente_asesor', '=', 'doc.id_usuario');
            $select[] = Schema::hasColumn('usuarios', 'nombres')
                ? DB::raw("COALESCE(doc.nombres, 'Docente asesor EFSRT') as asesor_nombre")
                : DB::raw("'Docente asesor EFSRT' as asesor_nombre");
        } else {
            $select[] = DB::raw("'Docente asesor EFSRT' as asesor_nombre");
        }

        if (Schema::hasColumn('expediente_efsrt', 'id_modulo') && Schema::hasTable('modulos_profesionales')) {
            $query->leftJoin('modulos_profesionales as mp', 'exp.id_modulo', '=', 'mp.id_modulo');
            $select[] = DB::raw("COALESCE(mp.nombre_modulo, e.programa_estudios, 'Módulo EFSRT') as modulo_nombre");
        } else {
            $select[] = DB::raw("COALESCE(e.programa_estudios, 'Módulo EFSRT') as modulo_nombre");
        }

        $filas = $query->select($select)->get();

        $expedientes = $filas->map(function ($row) {
            $emitida = !is_null($row->id_constancia) || !empty($row->codigo_documento);
            $horas = (int) ($row->horas_acumuladas ?? 0);
            $metaHoras = max(160, (int) ($row->horas_requeridas ?? 160));

            $idModulo = (int) ($row->id_modulo ?? 1);
            if (!in_array($idModulo, [1, 2, 3], true)) {
                $idModulo = 1;
            }

            $moduloKey = match ($idModulo) {
                1 => 'modulo1',
                2 => 'modulo2',
                3 => 'modulo3',
                default => 'modulo1',
            };

            $notaNum = is_numeric($row->nota) ? (float) $row->nota : null;
            $cumpleRequisitos = $horas >= $metaHoras;

            if ($emitida) {
                $estado = 'Constancia Emitida';
            } elseif ($cumpleRequisitos) {
                $estado = 'Apto para Constancia';
            } else {
                $estado = 'Horas Incompletas';
            }

            $codigoExp = $row->codigo_documento
                ?? ($row->id_expediente
                    ? '#EXP-M' . $idModulo . '-' . str_pad((string) $row->id_expediente, 4, '0', STR_PAD_LEFT)
                    : '#EXP-M' . $idModulo . '-' . str_pad((string) $row->id_estudiante, 4, '0', STR_PAD_LEFT));

            $iniciales = strtoupper(
                mb_substr($row->nombres ?? 'E', 0, 1) . mb_substr($row->apellidos ?? 'S', 0, 1)
            );

            return [
                'id_estudiante'     => $row->id_estudiante,
                'id_expediente'     => $row->id_expediente,
                'id_modulo'         => $idModulo,
                'id_constancia'     => $row->id_constancia,
                'emitida'           => $emitida,
                'nombre'            => trim(($row->nombres ?? '') . ' ' . ($row->apellidos ?? '')),
                'dni'               => $row->dni ?? '',
                'programa_estudios' => $row->programa_estudios ?? 'Diseño y Programación Web',
                'exp'               => $codigoExp,
                'codigo_expediente' => $codigoExp,
                'codigo_documento'  => $row->codigo_documento,
                'fecha_emision'     => $row->fecha_emision,
                'ini'               => $iniciales,
                'hrs'               => $horas,
                'horas_acumuladas'  => $horas,
                'horas_requeridas'  => $metaHoras,
                'nota'              => $notaNum,
                'estado'            => $estado,
                'modulo'            => $row->modulo_nombre ?? 'Módulo EFSRT',
                'moduloKey'         => $moduloKey,
                'empresa'           => $row->empresa_nombre ?? 'Empresa formadora asignada',
                'asesor'            => $row->asesor_nombre ?? 'Docente asesor EFSRT',
            ];
        });

        return response()->json($expedientes->values(), 200);
    }

    public function generar(Request $request)
    {
        $request->validate([
            'id_estudiante' => 'required|integer|exists:estudiantes,id_estudiante',
            'id_modulo'     => 'required|integer',
            'tipo_emision'  => 'nullable|string|in:Original,Duplicado',
        ]);

        $queryExistente = ConstanciaEmitida::where('id_estudiante', $request->id_estudiante);
        if (Schema::hasColumn('constancias_emitidas', 'id_modulo')) {
            $queryExistente->where('id_modulo', $request->id_modulo);
        }

        $existente = $queryExistente->first();

        if ($existente) {
            return response()->json([
                'success'        => false,
                'already_issued' => true,
                'message'        => 'Ya se emitió la constancia para este estudiante en el módulo seleccionado.',
                'constancia'     => $existente,
                'data'           => $existente,
            ], 409);
        }

        $expediente = DB::table('expediente_efsrt')
            ->where('id_estudiante', (int) $request->id_estudiante)
            ->where('id_modulo', (int) $request->id_modulo)
            ->orderByDesc('id_expediente')
            ->first();

        if (!$expediente) {
            return response()->json([
                'success' => false,
                'message' => 'No existe un expediente para el estudiante y módulo seleccionados.',
            ], 422);
        }

        $horasAcumuladas = (int) ($expediente->horas_acumuladas ?? 0);
        if ($horasAcumuladas < 160) {
            return response()->json([
                'success' => false,
                'message' => "Se requieren al menos 160 horas para emitir la constancia. Horas registradas: {$horasAcumuladas}.",
                'horas_requeridas' => 160,
                'horas_acumuladas' => $horasAcumuladas,
            ], 422);
        }

        $administrador = $request->user();
        $adminId = $administrador ? (int) $administrador->getAuthIdentifier() : 0;
        if ($adminId < 1) {
            return response()->json([
                'success' => false,
                'message' => 'No se pudo identificar al usuario que emite la constancia.',
            ], 401);
        }

        if (
            !Schema::hasColumn('constancias_emitidas', 'id_administrador')
            || !Schema::hasColumn('constancias_emitidas', 'id_expediente')
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Falta aplicar la migración que vincula la constancia con el expediente y el administrador.',
            ], 503);
        }

        $codigoDocumento = 'CONST-EFSRT-' . now()->year . '-' . strtoupper(Str::random(4));
        $rutaPdf = 'storage/constancias/constancia_' . $codigoDocumento . '.pdf';

        $payload = [
            'id_estudiante'    => $request->id_estudiante,
            'id_expediente'    => $expediente->id_expediente,
            'id_administrador' => $adminId,
            'codigo_documento' => $codigoDocumento,
            'tipo_emision'     => $request->input('tipo_emision', 'Original'),
            'fecha_emision'    => now(),
            'ruta_archivo_pdf' => $rutaPdf,
            'created_at'       => now(),
        ];

        if (Schema::hasColumn('constancias_emitidas', 'id_modulo')) {
            $payload['id_modulo'] = $request->id_modulo;
        }

        $constancia = ConstanciaEmitida::create($payload);

        $estudiante = DB::table('estudiantes')
            ->where('id_estudiante', (int) $request->id_estudiante)
            ->first();
        $destinatarios = collect();
        if ($estudiante && !empty($estudiante->dni)) {
            $destinatarios = $destinatarios->merge(
                User::query()->where('dni', $estudiante->dni)->get()
            );
        }
        if (
            isset($expediente->id_docente_asesor)
            && Schema::hasColumn('expediente_efsrt', 'id_docente_asesor')
        ) {
            $docente = User::find((int) $expediente->id_docente_asesor);
            if ($docente) {
                $destinatarios->push($docente);
            }
        }

        foreach ($destinatarios->unique('id_usuario') as $destinatario) {
            NotificadorEfsrt::enviar(
                $destinatario,
                'constancias',
                'Constancia EFSRT emitida',
                sprintf(
                    'La constancia %s de %s fue emitida.',
                    $codigoDocumento,
                    trim(($estudiante->nombres ?? '') . ' ' . ($estudiante->apellidos ?? '')) ?: 'un estudiante'
                ),
                (int) $destinatario->id_rol === 2 ? 'Mis Alumnos' : 'Constancias'
            );
        }

        return response()->json([
            'success'    => true,
            'message'    => 'Constancia generada correctamente',
            'constancia' => $constancia,
            'data'       => $constancia,
        ], 201);
    }
}
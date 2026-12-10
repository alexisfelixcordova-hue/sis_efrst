<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EvidenciaEfsrt;
use App\Models\User;
use App\Support\NotificadorEfsrt;
use App\Support\SupabaseStorage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class EvidenciaEfsrtController extends Controller
{
    private const TIPOS_EVIDENCIA = [
        'Ficha Asistencia',
        'Informe Semanal',
        'Evaluación Empresa',
        'Enlace Repositorio Web',
        'Bitácora semanal',
        'Informe parcial',
        'Actividades con foto',
    ];

    /**
     * Listar evidencias (con opción de filtrar por id_expediente)
     */
    public function index(Request $request)
    {
        $filters = $request->validate([
            'id_expediente' => 'sometimes|integer|min:1',
            'id_estudiante' => 'sometimes|integer|min:1',
            'id_modulo' => 'sometimes|integer|min:1',
        ]);
        $query = EvidenciaEfsrt::with('expediente');

        if (isset($filters['id_expediente'])) {
            $query->where('id_expediente', $filters['id_expediente']);
        } elseif (isset($filters['id_estudiante']) || isset($filters['id_modulo'])) {
            $query->whereHas('expediente', function ($expediente) use ($filters) {
                if (isset($filters['id_estudiante'])) {
                    $expediente->where('id_estudiante', $filters['id_estudiante']);
                }
                if (isset($filters['id_modulo'])) {
                    $expediente->where('id_modulo', $filters['id_modulo']);
                }
            });
        }

        $query->orderBy('id_evidencia', 'desc');
        $evidencias = $filters
            ? $query->get()
            : $query->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $evidencias
        ], 200);
    }

    /**
     * Registrar una evidencia en Supabase Storage o guardar una URL externa.
     */
    public function store(Request $request)
    {
        $soloFotosActividad = $request->input('tipo_evidencia') === 'Actividades con foto';
        $reglaArchivo = $soloFotosActividad
            ? 'file|image|mimes:jpg,jpeg,png,webp,gif|max:15360'
            : 'file|mimes:pdf,doc,docx,xls,xlsx,png,jpg,jpeg,webp,gif|max:15360';

        $validated = $request->validate([
            'id_expediente' => 'nullable|integer|exists:expediente_efsrt,id_expediente',
            'id_estudiante' => 'required_without:id_expediente|integer|exists:estudiantes,id_estudiante',
            'id_modulo' => 'required_with:id_estudiante|integer|exists:modulos_profesionales,id_modulo',
            'tipo_evidencia' => [
                'required',
                'string',
                'max:50',
                Rule::in(self::TIPOS_EVIDENCIA),
            ],
            'titulo_evidencia' => 'nullable|string|max:150',
            'archivo' => "nullable|{$reglaArchivo}",
            'archivos' => 'sometimes|array|min:1',
            'archivos.*' => $reglaArchivo,
            'ruta_archivo_o_url' => 'nullable|string|max:255',
        ]);

        if (
            $soloFotosActividad
            && !$request->hasFile('archivo')
            && !$request->hasFile('archivos')
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Adjunta al menos una foto de las actividades realizadas.',
            ], 422);
        }

        $idExpediente = $validated['id_expediente'] ?? null;
        if ($idExpediente !== null) {
            $expediente = DB::table('expediente_efsrt')
                ->where('id_expediente', $idExpediente)
                ->first();

            if (
                !$expediente
                || (isset($validated['id_estudiante'])
                    && (int) $expediente->id_estudiante !== (int) $validated['id_estudiante'])
                || (isset($validated['id_modulo'])
                    && (int) $expediente->id_modulo !== (int) $validated['id_modulo'])
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'El expediente no corresponde al estudiante y módulo seleccionados.',
                ], 422);
            }
        } elseif (isset($validated['id_estudiante'], $validated['id_modulo'])) {
            $idExpediente = $this->resolverOCrearExpediente(
                (int) $validated['id_estudiante'],
                (int) $validated['id_modulo']
            );
        }

        if (!$idExpediente) {
            return response()->json([
                'success' => false,
                'message' => 'No se encontró una asignación activa para crear el expediente del estudiante y módulo seleccionados.',
            ], 422);
        }

        $archivos = collect($request->file('archivos', []))
            ->filter()
            ->values();
        if ($request->hasFile('archivo')) {
            $archivos->push($request->file('archivo'));
        }

        if ($archivos->isEmpty() && !$request->filled('ruta_archivo_o_url')) {
            return response()->json([
                'success' => false,
                'message' => 'Adjunta al menos un archivo o proporciona una ruta/URL.',
            ], 422);
        }

        $rutasGuardadas = [];
        $almacenamiento = app(SupabaseStorage::class);
        try {
            foreach ($archivos as $archivo) {
                $rutasGuardadas[] = $almacenamiento->upload($archivo, 'evidencias_temp');
            }

            $evidencias = DB::transaction(function () use ($rutasGuardadas, $validated, $idExpediente, $request) {
                $titulo = $validated['titulo_evidencia']
                    ?? $validated['tipo_evidencia'];
                $evidencias = collect();

                foreach ($rutasGuardadas as $ruta) {
                    $evidencias->push(EvidenciaEfsrt::create([
                        'id_expediente' => $idExpediente,
                        'tipo_evidencia' => $validated['tipo_evidencia'],
                        'titulo_evidencia' => $titulo,
                        'ruta_archivo_o_url' => $ruta,
                        'created_at' => now(),
                    ]));
                }

                if ($archivos->isEmpty()) {
                    $evidencias->push(EvidenciaEfsrt::create([
                        'id_expediente' => $idExpediente,
                        'tipo_evidencia' => $validated['tipo_evidencia'],
                        'titulo_evidencia' => $titulo,
                        'ruta_archivo_o_url' => $request->input('ruta_archivo_o_url'),
                        'created_at' => now(),
                    ]));
                }

                return $evidencias;
            });
        } catch (\Throwable $error) {
            foreach ($rutasGuardadas as $ruta) {
                $almacenamiento->delete($ruta);
            }
            throw $error;
        }

        $datos = $evidencias->map(function (EvidenciaEfsrt $evidencia) {
            $ruta = $evidencia->ruta_archivo_o_url;
            return [
                ...$evidencia->toArray(),
                'name' => basename($ruta),
                'url' => filter_var($ruta, FILTER_VALIDATE_URL)
                    ? $ruta
                    : Storage::disk('public')->url($ruta),
            ];
        })->values();

        $expediente = DB::table('expediente_efsrt')
            ->where('id_expediente', $idExpediente)
            ->first();
        $estudiante = $expediente
            ? DB::table('estudiantes')->where('id_estudiante', $expediente->id_estudiante)->first()
            : null;
        $nombreEstudiante = trim(($estudiante->nombres ?? '') . ' ' . ($estudiante->apellidos ?? ''));
        $destinatarios = User::query()->where('id_rol', 1)->get();
        if (
            $expediente
            && Schema::hasColumn('expediente_efsrt', 'id_docente_asesor')
            && !empty($expediente->id_docente_asesor)
        ) {
            $docente = User::find((int) $expediente->id_docente_asesor);
            if ($docente) {
                $destinatarios->push($docente);
            }
        }
        NotificadorEfsrt::enviarAUsuarios(
            $destinatarios,
            (int) $request->user()->getAuthIdentifier(),
            'evidencias',
            'Nueva evidencia EFSRT',
            sprintf(
                '%s envió %s para %s.',
                $nombreEstudiante ?: 'Un estudiante',
                $validated['tipo_evidencia'],
                $validated['titulo_evidencia'] ?? $validated['tipo_evidencia']
            ),
            'Evaluación de Evidencias'
        );

        return response()->json([
            'success' => true,
            'message' => 'Evidencia registrada correctamente.',
            'data' => $datos->count() === 1 ? $datos->first() : $datos,
        ], 201);
    }

    private function resolverOCrearExpediente(int $idEstudiante, int $idModulo): ?int
    {
        if (
            !Schema::hasTable('asignacion_asesores')
            || !Schema::hasColumn('expediente_efsrt', 'id_estudiante')
            || !Schema::hasColumn('expediente_efsrt', 'id_modulo')
            || !Schema::hasColumn('expediente_efsrt', 'id_expediente')
        ) {
            return null;
        }

        return DB::transaction(function () use ($idEstudiante, $idModulo) {
            $asignacionQuery = DB::table('asignacion_asesores')
                ->where('id_estudiante', $idEstudiante)
                ->where('id_modulo', $idModulo);
            if (Schema::hasColumn('asignacion_asesores', 'id_asignacion')) {
                $asignacionQuery->orderByDesc('id_asignacion');
            }
            $asignacion = $asignacionQuery->lockForUpdate()->first();

            if (!$asignacion) {
                return null;
            }

            $expedienteQuery = DB::table('expediente_efsrt')
                ->where('id_estudiante', $idEstudiante)
                ->where('id_modulo', $idModulo);
            if (Schema::hasColumn('expediente_efsrt', 'id_expediente')) {
                $expedienteQuery->orderByDesc('id_expediente');
            }
            $idExistente = $expedienteQuery->value('id_expediente');
            if ($idExistente !== null) {
                return (int) $idExistente;
            }

            $datos = [
                'id_estudiante' => $idEstudiante,
                'id_modulo' => $idModulo,
            ];
            $columnasExpediente = Schema::getColumnListing('expediente_efsrt');
            $columnasAsignacion = Schema::getColumnListing('asignacion_asesores');

            foreach ([
                'id_docente_asesor' => 'id_docente',
                'id_empresa' => 'id_empresa',
                'id_representante_empresa' => 'id_representante_empresa',
                'periodo_academico' => 'periodo_academico',
                'fecha_inicio' => 'fecha_inicio',
            ] as $columnaExpediente => $columnaAsignacion) {
                if (
                    in_array($columnaExpediente, $columnasExpediente, true)
                    && in_array($columnaAsignacion, $columnasAsignacion, true)
                    && $asignacion->{$columnaAsignacion} !== null
                ) {
                    $datos[$columnaExpediente] = $asignacion->{$columnaAsignacion};
                }
            }

            if (in_array('estado_efsrt', $columnasExpediente, true)) {
                $datos['estado_efsrt'] = 'No efectuó';
            }
            if (in_array('horas_acumuladas', $columnasExpediente, true)) {
                $datos['horas_acumuladas'] = 0;
            }
            if (in_array('horas_requeridas', $columnasExpediente, true)) {
                $datos['horas_requeridas'] = 160;
            }
            if (in_array('portafolio_fisico_revisado', $columnasExpediente, true)) {
                $datos['portafolio_fisico_revisado'] = false;
            }
            if (in_array('created_at', $columnasExpediente, true)) {
                $datos['created_at'] = now();
            }
            if (in_array('updated_at', $columnasExpediente, true)) {
                $datos['updated_at'] = now();
            }

            return (int) DB::table('expediente_efsrt')->insertGetId($datos, 'id_expediente');
        });
    }

    /**
     * Mostrar una evidencia específica
     */
    public function show($id)
    {
        $evidencia = EvidenciaEfsrt::with('expediente')->find($id);

        if (!$evidencia) {
            return response()->json([
                'success' => false,
                'message' => 'Evidencia no encontrada'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $evidencia
        ], 200);
    }

    /**
     * Actualizar una evidencia existente
     */
    public function update(Request $request, $id)
    {
        $evidencia = EvidenciaEfsrt::find($id);

        if (!$evidencia) {
            return response()->json([
                'success' => false,
                'message' => 'Evidencia no encontrada'
            ], 404);
        }

        $soloFotosActividad = $request->input(
            'tipo_evidencia',
            $evidencia->tipo_evidencia
        ) === 'Actividades con foto';
        $reglaArchivo = $soloFotosActividad
            ? 'nullable|file|image|mimes:jpg,jpeg,png,webp,gif|max:10240'
            : 'nullable|file|mimes:pdf,doc,docx,png,jpg,jpeg|max:10240';

        $request->validate([
            'id_expediente' => 'sometimes|integer',
            'tipo_evidencia' => [
                'sometimes',
                'string',
                'max:50',
                Rule::in(self::TIPOS_EVIDENCIA),
            ],
            'titulo_evidencia' => 'sometimes|string|max:150',
            'archivo' => $reglaArchivo,
            'ruta_archivo_o_url' => 'nullable|string|max:255'
        ]);

        $rutaAnterior = $evidencia->ruta_archivo_o_url;
        $rutaFinal = $rutaAnterior;
        $rutaNueva = null;

        if ($request->hasFile('archivo')) {
            $rutaNueva = app(SupabaseStorage::class)->upload(
                $request->file('archivo'),
                'evidencias_temp'
            );
            $rutaFinal = $rutaNueva;
        } elseif ($request->filled('ruta_archivo_o_url')) {
            $rutaFinal = $request->ruta_archivo_o_url;
        }

        try {
            $evidencia->update([
                'id_expediente' => $request->input('id_expediente', $evidencia->id_expediente),
                'tipo_evidencia' => $request->input('tipo_evidencia', $evidencia->tipo_evidencia),
                'titulo_evidencia' => $request->input('titulo_evidencia', $evidencia->titulo_evidencia),
                'ruta_archivo_o_url' => $rutaFinal,
            ]);
        } catch (\Throwable $error) {
            if ($rutaNueva) {
                app(SupabaseStorage::class)->delete($rutaNueva);
            }
            throw $error;
        }

        if ($rutaAnterior !== $rutaFinal) {
            $this->eliminarArchivoAlmacenado($rutaAnterior);
        }

        return response()->json([
            'success' => true,
            'message' => 'Evidencia actualizada correctamente',
            'data' => $evidencia
        ], 200);
    }

    /**
     * Eliminar una evidencia
     */
    public function destroy($id)
    {
        $evidencia = EvidenciaEfsrt::find($id);

        if (!$evidencia) {
            return response()->json([
                'success' => false,
                'message' => 'Evidencia no encontrada'
            ], 404);
        }

        $this->eliminarArchivoAlmacenado($evidencia->ruta_archivo_o_url);

        $evidencia->delete();

        return response()->json([
            'success' => true,
            'message' => 'Evidencia eliminada correctamente'
        ], 200);
    }

    private function eliminarArchivoAlmacenado(?string $ruta): void
    {
        if (!$ruta || app(SupabaseStorage::class)->delete($ruta)) {
            return;
        }

        if (filter_var($ruta, FILTER_VALIDATE_URL)) {
            return;
        }

        $rutaLocal = ltrim($ruta, '/');
        if (str_starts_with($rutaLocal, 'storage/')) {
            $rutaLocal = substr($rutaLocal, strlen('storage/'));
        }

        if (Storage::disk('public')->exists($rutaLocal)) {
            Storage::disk('public')->delete($rutaLocal);
        }
    }
}
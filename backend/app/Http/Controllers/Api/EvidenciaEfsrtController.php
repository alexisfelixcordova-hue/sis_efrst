<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EvidenciaEfsrt;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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
        'Informe final',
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
     * Registrar una nueva evidencia (subir archivo a carpeta temporal o guardar URL)
     */
    public function store(Request $request)
    {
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
            'archivo' => 'nullable|file|mimes:pdf,doc,docx,xls,xlsx,png,jpg,jpeg,webp,gif|max:15360',
            'archivos' => 'sometimes|array|min:1',
            'archivos.*' => 'file|mimes:pdf,doc,docx,xls,xlsx,png,jpg,jpeg,webp,gif|max:15360',
            'ruta_archivo_o_url' => 'nullable|string|max:255',
        ]);

        $idExpediente = $validated['id_expediente'] ?? DB::table('expediente_efsrt')
            ->where('id_estudiante', $validated['id_estudiante'])
            ->where('id_modulo', $validated['id_modulo'])
            ->orderByDesc('id_expediente')
            ->value('id_expediente');

        if (!$idExpediente) {
            return response()->json([
                'success' => false,
                'message' => 'No existe un expediente para el estudiante y módulo seleccionados.',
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
        try {
            $evidencias = DB::transaction(function () use ($archivos, $validated, $idExpediente, $request, &$rutasGuardadas) {
                $titulo = $validated['titulo_evidencia']
                    ?? $validated['tipo_evidencia'];
                $evidencias = collect();

                foreach ($archivos as $archivo) {
                    $ruta = $archivo->store('evidencias_temp', 'public');
                    if (!$ruta) {
                        throw new \RuntimeException('No se pudo guardar un archivo de evidencia.');
                    }
                    $rutasGuardadas[] = $ruta;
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
            if ($rutasGuardadas) {
                Storage::disk('public')->delete($rutasGuardadas);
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

        return response()->json([
            'success' => true,
            'message' => 'Evidencia registrada correctamente.',
            'data' => $datos->count() === 1 ? $datos->first() : $datos,
        ], 201);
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

        $request->validate([
            'id_expediente' => 'sometimes|integer',
            'tipo_evidencia' => [
                'sometimes',
                'string',
                'max:50',
                Rule::in(self::TIPOS_EVIDENCIA),
            ],
            'titulo_evidencia' => 'sometimes|string|max:150',
            'archivo' => 'nullable|file|mimes:pdf,doc,docx,png,jpg,jpeg|max:10240',
            'ruta_archivo_o_url' => 'nullable|string|max:255'
        ]);

        $rutaFinal = $evidencia->ruta_archivo_o_url;

        // Si envían un nuevo archivo físico
        if ($request->hasFile('archivo')) {
            // Eliminar el archivo anterior si era físico en storage
            if (Storage::disk('public')->exists($evidencia->ruta_archivo_o_url)) {
                Storage::disk('public')->delete($evidencia->ruta_archivo_o_url);
            }
            $rutaFinal = $request->file('archivo')->store('evidencias_temp', 'public');
        } elseif ($request->filled('ruta_archivo_o_url')) {
            $rutaFinal = $request->ruta_archivo_o_url;
        }

        $evidencia->update([
            'id_expediente' => $request->input('id_expediente', $evidencia->id_expediente),
            'tipo_evidencia' => $request->input('tipo_evidencia', $evidencia->tipo_evidencia),
            'titulo_evidencia' => $request->input('titulo_evidencia', $evidencia->titulo_evidencia),
            'ruta_archivo_o_url' => $rutaFinal,
        ]);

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

        // Eliminar archivo físico de storage si existe y no es una URL externa
        if (Storage::disk('public')->exists($evidencia->ruta_archivo_o_url)) {
            Storage::disk('public')->delete($evidencia->ruta_archivo_o_url);
        }

        $evidencia->delete();

        return response()->json([
            'success' => true,
            'message' => 'Evidencia eliminada correctamente'
        ], 200);
    }
}
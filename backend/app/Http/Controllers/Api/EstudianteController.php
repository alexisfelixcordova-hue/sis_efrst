<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Estudiante;
use App\Models\User;
use App\Support\NotificadorEfsrt;
use App\Support\ReglasPersona;
use App\Support\SupabaseStorage;
use App\Support\TextoUnicode;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

class EstudianteController extends Controller
{
    private const PROGRAMA_ESTUDIOS = 'Diseño y Programación Web';
    private const CACHE_TODOS = 'estudiantes_todos';
    private const CACHE_SEGUNDOS = 30;
    private const MAX_POR_PAGINA = 1000;

    private function nombreCompletoNormalizado(?string $nombres, ?string $apellidos): string
    {
        $nombre = trim(($nombres ?? '') . ' ' . ($apellidos ?? ''));
        $nombre = \Normalizer::normalize($nombre, \Normalizer::FORM_D) ?: $nombre;
        $nombre = preg_replace('/\p{Mn}+/u', '', $nombre) ?? $nombre;
        $nombre = preg_replace('/\s+/u', ' ', $nombre) ?? $nombre;

        return mb_strtolower(trim($nombre), 'UTF-8');
    }

    private function existeNombreCompleto(string $nombres, string $apellidos, ?int $idExcluir = null): bool
    {
        $nombreNuevo = $this->nombreCompletoNormalizado($nombres, $apellidos);

        $consulta = Estudiante::query()->select(['id_estudiante', 'nombres', 'apellidos']);
        if ($idExcluir !== null) {
            $consulta->where('id_estudiante', '!=', $idExcluir);
        }

        return $consulta->get()->contains(function (Estudiante $estudiante) use ($nombreNuevo) {
            return $this->nombreCompletoNormalizado(
                $estudiante->nombres,
                $estudiante->apellidos
            ) === $nombreNuevo;
        });
    }

    private function normalizarEstadoEstudiante(Request $request): void
    {
        $estado = mb_strtolower(trim((string) $request->input('estado', '')), 'UTF-8');
        $estado = \Normalizer::normalize($estado, \Normalizer::FORM_D) ?: $estado;
        $estado = preg_replace('/\p{Mn}+/u', '', $estado) ?? $estado;

        if (str_contains($estado, 'egres') || str_contains($estado, 'complet') || str_contains($estado, 'titul')) {
            $estado = 'Egresado';
        } elseif (str_contains($estado, 'pend') || str_contains($estado, 'observ') || str_contains($estado, 'revision')) {
            $estado = 'Pendiente';
        } else {
            $estado = 'En progreso';
        }

        $request->merge(['estado' => $estado]);
    }

    private function agregarEstadoPracticasActivas(array $estudiantes): array
    {
        $ids = array_values(array_filter(array_map(
            fn ($estudiante) => $estudiante['id_estudiante'] ?? null,
            $estudiantes
        )));

        if (!$ids || !Schema::hasTable('asignacion_asesores')) {
            return array_map(
                fn ($estudiante) => array_merge($estudiante, ['practica_activa' => false]),
                $estudiantes
            );
        }

        $asignaciones = DB::table('asignacion_asesores as asign')
            ->whereIn('asign.id_estudiante', $ids);

        if (Schema::hasTable('expediente_efsrt') && Schema::hasColumn('expediente_efsrt', 'id_estudiante')) {
            $columnaNota = collect(['nota', 'calificacion'])
                ->first(fn ($columna) => Schema::hasColumn('expediente_efsrt', $columna));

            if ($columnaNota) {
                $asignaciones->whereNotExists(function ($query) use ($columnaNota) {
                    $query->selectRaw('1')
                        ->from('expediente_efsrt as exp')
                        ->whereColumn('exp.id_estudiante', 'asign.id_estudiante')
                        ->whereNotNull("exp.{$columnaNota}");

                    if (
                        Schema::hasColumn('asignacion_asesores', 'id_modulo')
                        && Schema::hasColumn('expediente_efsrt', 'id_modulo')
                    ) {
                        $query->whereColumn('exp.id_modulo', 'asign.id_modulo');
                    }
                    if (
                        Schema::hasColumn('asignacion_asesores', 'periodo_academico')
                        && Schema::hasColumn('expediente_efsrt', 'periodo_academico')
                    ) {
                        $query->whereColumn('exp.periodo_academico', 'asign.periodo_academico');
                    }
                });
            }
        }

        $activos = array_fill_keys(
            $asignaciones->distinct()->pluck('asign.id_estudiante')->map(fn ($id) => (string) $id)->all(),
            true
        );

        return array_map(
            fn ($estudiante) => array_merge($estudiante, [
                'practica_activa' => isset($activos[(string) ($estudiante['id_estudiante'] ?? '')]),
            ]),
            $estudiantes
        );
    }

    public function index(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $perPageInput = (int) $request->input('per_page', 10);
        $todos = $request->boolean('all')
            || $request->boolean('todos')
            || $perPageInput >= 500;

        if ($todos && $search === '') {
            $estudiantes = Cache::remember(
                self::CACHE_TODOS,
                self::CACHE_SEGUNDOS,
                fn () => Estudiante::query()
                    ->orderBy('id_estudiante', 'desc')
                    ->get()
                    ->toArray()
            );
            $estudiantes = $this->agregarEstadoPracticasActivas($estudiantes);

            return response()->json([
                'success' => true,
                'data'    => $estudiantes,
            ], 200);
        }

        $query = Estudiante::query();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('dni', 'ILIKE', "%{$search}%")
                  ->orWhere('nombres', 'ILIKE', "%{$search}%")
                  ->orWhere('apellidos', 'ILIKE', "%{$search}%");
            });
        }

        $query->orderBy('id_estudiante', 'desc');

        if ($todos) {
            $estudiantes = $query->get()->toArray();
        } else {
            $porPagina = max(1, min($perPageInput, self::MAX_POR_PAGINA));
            $estudiantes = $query->paginate($porPagina);
        }
        if ($todos) {
            $estudiantes = $this->agregarEstadoPracticasActivas($estudiantes);
        } else {
            $estudiantes->setCollection(collect(
                $this->agregarEstadoPracticasActivas($estudiantes->getCollection()->toArray())
            ));
        }

        return response()->json([
            'success' => true,
            'data'    => $estudiantes,
        ], 200);
    }

    public function store(Request $request)
    {
        TextoUnicode::normalizarCampos($request, [
            'nombres',
            'apellidos',
            'programa_estudios',
            'semestre',
            'estado',
            'direccion',
        ]);
        $this->normalizarEstadoEstudiante($request);

        $validated = $request->validate([
            'dni' => ['bail', 'required', 'string', 'digits:8', 'regex:/^[0-9]{8}$/', 'unique:estudiantes,dni'],
            'nombres' => ['bail', 'required', 'string', 'max:100', 'regex:' . ReglasPersona::REGEX_NOMBRE],
            'apellidos' => ['bail', 'required', 'string', 'max:100', 'regex:' . ReglasPersona::REGEX_NOMBRE],
            'correo' => 'required|email|max:100|unique:estudiantes,correo',
            'telefono' => ['bail', 'required', 'string', 'regex:/^[0-9]{9}$/'],
            'programa_estudios' => 'required|string|in:Diseño y Programación Web|max:100',
            'semestre' => 'required|string|max:20',
            'direccion' => 'required|string|max:150',
            'estado' => 'required|string|in:En progreso,Pendiente,Egresado',
            'foto' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ], ReglasPersona::mensajes());

        if ($this->existeNombreCompleto($validated['nombres'], $validated['apellidos'])) {
            throw ValidationException::withMessages([
                'nombres' => 'Ya existe un estudiante con el mismo nombre y apellidos.',
            ]);
        }

        $validated['programa_estudios'] = self::PROGRAMA_ESTUDIOS;
        if (empty($validated['estado'])) {
            $validated['estado'] = 'En progreso';
        }

        $rutaFoto = null;
        if ($request->hasFile('foto')) {
            $rutaFoto = app(SupabaseStorage::class)->upload(
                $request->file('foto'),
                'estudiantes'
            );
            $validated['foto_url'] = $rutaFoto;
        }

        unset($validated['foto']);
        try {
            $estudiante = Estudiante::create($validated);
        } catch (Throwable $error) {
            if ($rutaFoto) {
                app(SupabaseStorage::class)->delete($rutaFoto);
            }
            throw $error;
        }
        Cache::forget(self::CACHE_TODOS);
        $nombreEstudiante = trim($estudiante->nombres . ' ' . $estudiante->apellidos);
        NotificadorEfsrt::enviarAUsuarios(
            User::query()->where('id_rol', 1)->get(),
            (int) $request->user()->getAuthIdentifier(),
            'estudiantes',
            'Nuevo estudiante registrado',
            sprintf('%s fue agregado al registro estudiantil.', $nombreEstudiante),
            'Estudiantes'
        );

        return response()->json([
            'success' => true,
            'message' => 'Estudiante registrado correctamente',
            'data' => $estudiante
        ], 201);
    }

    public function show($id)
    {
        $estudiante = Estudiante::find($id);

        if (!$estudiante) {
            return response()->json([
                'success' => false,
                'message' => 'Estudiante no encontrado'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $estudiante
        ], 200);
    }

    public function update(Request $request, $id)
    {
        $estudiante = Estudiante::find($id);

        if (!$estudiante) {
            return response()->json([
                'success' => false,
                'message' => 'Estudiante no encontrado'
            ], 404);
        }

        TextoUnicode::normalizarCampos($request, [
            'nombres',
            'apellidos',
            'programa_estudios',
            'semestre',
            'estado',
            'direccion',
        ]);
        $this->normalizarEstadoEstudiante($request);

        $validated = $request->validate([
            'dni' => ['bail', 'required', 'string', 'digits:8', 'regex:/^[0-9]{8}$/', 'unique:estudiantes,dni,' . $id . ',id_estudiante'],
            'nombres' => ['bail', 'required', 'string', 'max:100', 'regex:' . ReglasPersona::REGEX_NOMBRE],
            'apellidos' => ['bail', 'required', 'string', 'max:100', 'regex:' . ReglasPersona::REGEX_NOMBRE],
            'correo' => 'required|email|max:100|unique:estudiantes,correo,' . $id . ',id_estudiante',
            'telefono' => ['bail', 'required', 'string', 'regex:/^[0-9]{9}$/'],
            'programa_estudios' => 'required|string|in:Diseño y Programación Web|max:100',
            'semestre' => 'required|string|max:20',
            'direccion' => 'required|string|max:150',
            'estado' => 'required|string|in:En progreso,Pendiente,Egresado',
            'foto' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'eliminar_foto' => 'nullable',
        ], ReglasPersona::mensajes());

        if ($this->existeNombreCompleto(
            $validated['nombres'],
            $validated['apellidos'],
            (int) $estudiante->id_estudiante
        )) {
            throw ValidationException::withMessages([
                'nombres' => 'Ya existe un estudiante con el mismo nombre y apellidos.',
            ]);
        }
        if (array_key_exists('programa_estudios', $validated)) {
            $validated['programa_estudios'] = self::PROGRAMA_ESTUDIOS;
        }

        $eliminarFoto = filter_var($request->input('eliminar_foto', false), FILTER_VALIDATE_BOOLEAN);
        $fotoAnterior = $estudiante->foto_url;
        $rutaFotoNueva = null;
        $datosEstudianteCambiaron = collect([
            'dni',
            'nombres',
            'apellidos',
            'correo',
            'telefono',
            'direccion',
            'programa_estudios',
            'semestre',
            'estado',
        ])
            ->contains(fn ($campo) => array_key_exists($campo, $validated)
                && (string) $validated[$campo] !== (string) $estudiante->{$campo});

        if ($request->hasFile('foto')) {
            $rutaFotoNueva = app(SupabaseStorage::class)->upload(
                $request->file('foto'),
                'estudiantes'
            );
            $validated['foto_url'] = $rutaFotoNueva;
        } elseif ($eliminarFoto) {
            $validated['foto_url'] = null;
        }

        unset($validated['foto'], $validated['eliminar_foto']);

        try {
            $estudiante->update($validated);
        } catch (Throwable $error) {
            if ($rutaFotoNueva) {
                app(SupabaseStorage::class)->delete($rutaFotoNueva);
            }
            throw $error;
        }

        if ($fotoAnterior && ($eliminarFoto || $rutaFotoNueva)) {
            $this->eliminarFotoAnterior($fotoAnterior);
        }

        Cache::forget(self::CACHE_TODOS);
        if ($datosEstudianteCambiaron) {
            $nombreEstudiante = trim($estudiante->nombres . ' ' . $estudiante->apellidos);
            NotificadorEfsrt::enviarAUsuarios(
                User::query()->where('id_rol', 1)->get(),
                (int) $request->user()->getAuthIdentifier(),
                'estudiantes',
                'Ficha de estudiante actualizada',
                sprintf('Se actualizaron los datos de %s.', $nombreEstudiante),
                'Estudiantes'
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Estudiante actualizado correctamente',
            'data' => $estudiante->fresh()
        ], 200);
    }

    public function destroy(Request $request, $id)
    {
        $estudiante = Estudiante::find($id);

        if (!$estudiante) {
            return response()->json([
                'success' => false,
                'message' => 'Estudiante no encontrado'
            ], 404);
        }

        $fotoAnterior = $estudiante->foto_url;
        $estudiante->delete();

        $this->eliminarFotoAnterior($fotoAnterior);

        Cache::forget(self::CACHE_TODOS);
        NotificadorEfsrt::enviarAUsuarios(
            User::query()->where('id_rol', 1)->get(),
            (int) $request->user()->getAuthIdentifier(),
            'estudiantes',
            'Estudiante eliminado',
            sprintf('%s fue retirado del registro estudiantil.', trim($estudiante->nombres . ' ' . $estudiante->apellidos)),
            'Estudiantes'
        );

        return response()->json([
            'success' => true,
            'message' => 'Estudiante eliminado correctamente'
        ], 200);
    }

    public function consultarDni($dni)
    {
        $dni = preg_replace('/\D/', '', trim($dni));

        if (strlen($dni) !== 8) {
            return response()->json(['error' => 'El DNI debe tener exactamente 8 dígitos.'], 400);
        }

        $token = $_ENV['DECOLECTA_API_TOKEN']
            ?? $_SERVER['DECOLECTA_API_TOKEN']
            ?? env('DECOLECTA_API_TOKEN')
            ?? $_ENV['SUNAT_API_TOKEN']
            ?? $_SERVER['SUNAT_API_TOKEN']
            ?? env('SUNAT_API_TOKEN');

        $url = 'https://api.decolecta.com/v1/reniec/dni?numero=' . urlencode($dni);

        $curl = curl_init();
        curl_setopt_array($curl, [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_TIMEOUT => 15,
            CURLOPT_HTTPHEADER => [
                'Accept: application/json',
                'Authorization: Bearer ' . $token
            ],
            CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
        ]);

        $response = curl_exec($curl);
        $httpCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
        $curlError = curl_error($curl);
        curl_close($curl);

        if ($curlError) {
            return response()->json(['error' => 'Error de conexión con el servicio externo: ' . $curlError], 500);
        }

        if ($httpCode !== 200) {
            return response()->json([
                'error' => 'No se pudo obtener información de la RENIEC (Código HTTP: ' . $httpCode . ')',
                'detalles' => json_decode($response, true) ?? $response
            ], $httpCode);
        }

        $data = json_decode($response, true);
        if (!$data) {
            return response()->json(['error' => 'Respuesta no procesable del servicio externo.'], 500);
        }

        return response()->json($data, 200);
    }

    private function rutaAlmacenada(?string $fotoUrl): ?string
    {
        if (!$fotoUrl) {
            return null;
        }

        $ruta = parse_url($fotoUrl, PHP_URL_PATH) ?: $fotoUrl;
        if (!str_starts_with($ruta, '/storage/')) {
            return null;
        }

        return substr($ruta, strlen('/storage/'));
    }

    private function eliminarFotoAnterior(?string $fotoUrl): void
    {
        if (!$fotoUrl || app(SupabaseStorage::class)->delete($fotoUrl)) {
            return;
        }

        $ruta = $this->rutaAlmacenada($fotoUrl);
        if ($ruta && Storage::disk('public')->exists($ruta)) {
            Storage::disk('public')->delete($ruta);
        }
    }
}
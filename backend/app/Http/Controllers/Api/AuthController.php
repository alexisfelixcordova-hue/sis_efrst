<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Support\ReglasPersona;
use App\Support\SupabaseStorage;
use App\Support\NotificadorEfsrt;
use App\Support\TextoUnicode;
use Throwable;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'correo'   => ['required', 'email'],
            'password' => ['required']
        ]);

        // Cargamos la relación del rol para asegurarnos de obtener su nombre
        $user = User::with('rol')->where('correo', $request->correo)->first();

        if (!$user || !Hash::check($request->password, $user->contrasena_hash)) {
            return response()->json([
                'success' => false,
                'message' => 'Credenciales incorrectas'
            ], 401);
        }

        $token = $user->createToken('efsrt_auth_token')->plainTextToken;
        NotificadorEfsrt::enviar(
            $user,
            'login',
            'Nuevo inicio de sesión',
            'Se inició sesión en tu cuenta EFSRT.',
            'Perfil'
        );

        return response()->json([
            'success'      => true,
            'message'      => 'Bienvenido al sistema EFSRT - IESTP Avelino Cáceres',
            'access_token' => $token,
            'token_type'   => 'Bearer',
            'user'         => [
                'id_usuario'  => $user->id_usuario,
                'dni'         => $user->dni,
                'nombres'     => $user->nombres,
                'apellidos'   => $user->apellidos,
                'correo'      => $user->correo,
                'telefono'    => $user->telefono,
                'foto_perfil' => $user->foto_perfil,
                'id_rol'      => $user->id_rol,
                'rol_nombre'  => $user->rol ? $user->rol->nombre_rol : ($user->id_rol == 1 ? 'Administrador' : 'Docente'),
                'rol'         => $user->rol ? $user->rol->nombre_rol : ($user->id_rol == 1 ? 'Administrador' : 'Docente')
            ]
        ], 200);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Sesión cerrada correctamente'
        ], 200);
    }

    public function perfil(Request $request)
    {
        // Buscamos al usuario autenticado actual y cargamos su relación 'rol' desde la BD
        $usuario = User::with('rol')->find($request->user()->getKey());
        $sede = (int) $usuario->id_rol === 2
            ? $usuario->docenteProfile?->sede
            : null;

        return response()->json([
            'success' => true,
            'data'    => [
                'id_usuario'  => $usuario->id_usuario,
                'dni'         => $usuario->dni,
                'nombres'     => $usuario->nombres,
                'apellidos'   => $usuario->apellidos,
                'correo'      => $usuario->correo,
                'correo_personal' => $usuario->correo_personal,
                'telefono'    => $usuario->telefono,
                'sede'        => $sede,
                'foto_perfil' => $usuario->foto_perfil,
                'id_rol'      => $usuario->id_rol,
                'rol_nombre'  => $usuario->rol ? $usuario->rol->nombre_rol : ($usuario->id_rol == 1 ? 'Administrador' : 'Docente')
            ]
        ], 200);
    }

    public function register(Request $request)
    {
        TextoUnicode::normalizarCampos($request, ['name', 'nombres', 'apellidos']);

        $request->validate([
            'dni'       => ['bail', 'required', 'string', 'digits:8', 'regex:/^[0-9]{8}$/', 'unique:usuarios,dni'],
            'name'      => ['bail', 'required_without:nombres', 'string', 'max:100', 'regex:' . ReglasPersona::REGEX_NOMBRE],
            'nombres'   => ['bail', 'required_without:name', 'string', 'max:100', 'regex:' . ReglasPersona::REGEX_NOMBRE],
            'apellidos' => ['bail', 'required', 'string', 'max:100', 'regex:' . ReglasPersona::REGEX_NOMBRE],
            'correo'    => 'required|email|max:150|unique:usuarios,correo',
            'password'  => 'required|min:6',
            'rol_id'    => 'sometimes|integer|exists:roles,id_rol',
            'id_rol'    => 'sometimes|integer|exists:roles,id_rol',
            'telefono'  => ['nullable', 'string', 'regex:/^[0-9]{9}$/'],
            'foto'      => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048'
        ], ReglasPersona::mensajes());

        // Determinamos el rol a asignar (por defecto 2 = Docente si no se especifica)
        $idRolAsignado = $request->rol_id ?? $request->id_rol ?? 2;

        $fotoPerfil = null;
        $rutaGuardada = null;
        try {
            if ($request->hasFile('foto')) {
                $archivo = $request->file('foto');
                $rutaGuardada = app(SupabaseStorage::class)->upload($archivo, 'perfiles');
                $fotoPerfil = $rutaGuardada;
            }

            $user = User::create([
                'dni'             => $request->dni ?? '00000000',
                'nombres'         => $request->name ?? $request->nombres,
                'apellidos'       => $request->apellidos,
                'correo'          => $request->correo,
                'telefono'        => $request->telefono,
                'foto_perfil'     => $fotoPerfil,
                'contrasena_hash' => Hash::make($request->password),
                'estado_cuenta'   => 'Activo',
                'id_rol'          => $idRolAsignado
            ]);
        } catch (Throwable $error) {
            if ($rutaGuardada) {
                app(SupabaseStorage::class)->delete($rutaGuardada);
            }
            throw $error;
        }

        // Cargamos la relación del rol directamente desde la base de datos para la respuesta
        $user->load('rol');

        return response()->json([
            'success' => true,
            'message' => 'Usuario registrado exitosamente en la base de datos',
            'data'    => [
                'id_usuario'    => $user->id_usuario,
                'dni'           => $user->dni,
                'nombres'       => $user->nombres,
                'apellidos'     => $user->apellidos,
                'correo'        => $user->correo,
                'foto_perfil'   => $user->foto_perfil,
                'id_rol'        => $user->id_rol,
                'rol'           => $user->rol ? $user->rol->nombre_rol : ($user->id_rol == 1 ? 'Administrador' : 'Docente'),
                'estado_cuenta' => $user->estado_cuenta
            ]
        ], 201);
    }

    public function index(Request $request)
    {
        if ($request->has('rol')) {
            $usuarios = User::where('id_rol', $request->rol)->get();
            return response()->json(['success' => true, 'data' => $usuarios], 200);
        }

        return response()->json(['success' => true, 'data' => User::all()], 200);
    }

    public function show($id)
    {
        $usuario = User::findOrFail($id);
        return response()->json(['success' => true, 'data' => $usuario], 200);
    }

    public function update(Request $request, $id = null)
    {
        TextoUnicode::normalizarCampos($request, ['name', 'nombres', 'apellidos']);

        $idObjetivo = $id ?? $request->user()->getKey();
        $usuario = User::findOrFail($idObjetivo);
        $primaryKey = $usuario->getKey();
        $keyName = $usuario->getKeyName();

        $datosValidados = $request->validate([
            'name'      => ['sometimes', 'required', 'string', 'max:100', 'regex:' . ReglasPersona::REGEX_NOMBRE],
            'nombres'   => ['sometimes', 'required', 'string', 'max:100', 'regex:' . ReglasPersona::REGEX_NOMBRE],
            'apellidos' => ['sometimes', 'required', 'string', 'max:100', 'regex:' . ReglasPersona::REGEX_NOMBRE],
            'dni'       => ['sometimes', 'required', 'string', 'digits:8', 'regex:/^[0-9]{8}$/', 'unique:usuarios,dni,' . $primaryKey . ',' . $keyName],
            'correo'    => 'sometimes|required|email|max:150|unique:usuarios,correo,' . $primaryKey . ',' . $keyName,
            'correo_personal' => 'sometimes|nullable|email|max:150',
            'telefono'  => ['sometimes', 'nullable', 'string', 'regex:/^[0-9]{9}$/'],
            'sede'      => 'sometimes|nullable|string|max:150',
            'rol_id'    => 'sometimes|integer|exists:roles,id_rol',
            'id_rol'    => 'sometimes|integer|exists:roles,id_rol',
            'foto'      => 'sometimes|nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'password'  => 'sometimes|nullable|string|min:8|confirmed',
        ], ReglasPersona::mensajes());

        $datosActualizacion = [
            'nombres'   => $request->name ?? $request->nombres ?? $usuario->nombres,
            'apellidos' => $request->apellidos ?? $usuario->apellidos,
            'dni'       => $request->dni ?? $usuario->dni,
            'correo'    => $request->correo ?? $usuario->correo,
            'telefono'  => array_key_exists('telefono', $datosValidados)
                ? $datosValidados['telefono']
                : $usuario->telefono,
            'id_rol'    => $request->rol_id ?? $request->id_rol ?? $usuario->id_rol,
        ];
        if (array_key_exists('correo_personal', $datosValidados)) {
            $datosActualizacion['correo_personal'] = $datosValidados['correo_personal'];
        }

        $perfilDocente = null;
        if (array_key_exists('sede', $datosValidados)) {
            if ((int) $usuario->id_rol !== 2) {
                return response()->json([
                    'success' => false,
                    'message' => 'La sede solo se puede modificar desde una cuenta docente.',
                ], 422);
            }

            $perfilDocente = $usuario->docenteProfile;
            if (!$perfilDocente) {
                return response()->json([
                    'success' => false,
                    'message' => 'No existe una ficha docente vinculada para guardar la sede.',
                ], 422);
            }
        }
        $cambioPassword = $request->filled('password');
        if ($cambioPassword) {
            $datosActualizacion['contrasena_hash'] = Hash::make($request->password);
        }
        $fotoAnterior = $usuario->foto_perfil;
        $rutaFotoNueva = null;

        if ($request->hasFile('foto')) {
            $archivo = $request->file('foto');
            $rutaFotoNueva = app(SupabaseStorage::class)->upload($archivo, 'perfiles');
            $datosActualizacion['foto_perfil'] = $rutaFotoNueva;
        }

        try {
            DB::transaction(function () use ($usuario, $datosActualizacion, $perfilDocente, $datosValidados) {
                $usuario->update($datosActualizacion);
                if ($perfilDocente) {
                    $perfilDocente->update(['sede' => $datosValidados['sede']]);
                }
            });
        } catch (\Throwable $error) {
            if ($rutaFotoNueva) {
                app(SupabaseStorage::class)->delete($rutaFotoNueva);
            }
            throw $error;
        }

        if ($rutaFotoNueva) {
            $this->eliminarFotoAnterior($fotoAnterior);
        }
        if ($cambioPassword) {
            $this->notificarCambioPassword($usuario);
        }

        return response()->json([
            'success' => true,
            'message' => 'Usuario actualizado correctamente en la base de datos',
            'data'    => $usuario
        ], 200);
    }

    public function actualizarFoto(Request $request, $id = null)
    {
        $request->validate([
            'foto' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $usuarioAuth = $request->user();
        $idObjetivo = $id ?? $usuarioAuth->getKey();
        $usuario = User::findOrFail($idObjetivo);

        $archivo = $request->file('foto');
        $fotoAnterior = $usuario->foto_perfil;
        $rutaGuardada = app(SupabaseStorage::class)->upload($archivo, 'perfiles');
        $urlPublica = $rutaGuardada;

        try {
            $usuario->update(['foto_perfil' => $urlPublica]);
        } catch (\Throwable $error) {
            app(SupabaseStorage::class)->delete($rutaGuardada);
            throw $error;
        }
        $this->eliminarFotoAnterior($fotoAnterior);

        return response()->json([
            'success'     => true,
            'message'     => 'Foto de perfil actualizada correctamente',
            'foto_perfil' => $urlPublica,
            'foto_url'    => $urlPublica,
            'data'        => $usuario
        ], 200);
    }

    public function destroy(Request $request, $id)
    {
        $usuarioAEliminar = User::findOrFail($id);
        $usuarioLogueado = $request->user();

        if ($usuarioLogueado && $usuarioLogueado->getKey() == $usuarioAEliminar->getKey()) {
            return response()->json([
                'success' => false,
                'message' => 'Acción no permitida: No puedes eliminar tu propia cuenta de usuario activo.'
            ], 422);
        }

        if ($usuarioAEliminar->getKey() == 1) {
            return response()->json([
                'success' => false,
                'message' => 'Acción no permitida: Este usuario administrador principal está protegido.'
            ], 422);
        }

        $usuarioAEliminar->delete();

        return response()->json([
            'success' => true,
            'message' => 'Usuario eliminado correctamente'
        ], 200);
    }

    private function eliminarFotoAnterior(?string $foto): void
    {
        if (!$foto) {
            return;
        }

        if (app(SupabaseStorage::class)->delete($foto)) {
            return;
        }

        $ruta = parse_url($foto, PHP_URL_PATH) ?: $foto;
        if (!preg_match('#^/?storage/(.+)$#', $ruta, $coincidencias)) {
            return;
        }

        $rutaAlmacenada = $coincidencias[1];
        if (Storage::disk('public')->exists($rutaAlmacenada)) {
            Storage::disk('public')->delete($rutaAlmacenada);
        }
    }

    public function cambiarPassword(Request $request)
    {
        $request->validate([
            'password_actual' => 'required',
            'password_nueva'  => 'required|min:8|confirmed',
        ]);

        $user = $request->user();

        if (!Hash::check($request->password_actual, $user->contrasena_hash)) {
            return response()->json([
                'success' => false,
                'message' => 'La contraseña actual es incorrecta'
            ], 422);
        }

        $user->update(['contrasena_hash' => Hash::make($request->password_nueva)]);
        $this->notificarCambioPassword($user);

        return response()->json([
            'success' => true,
            'message' => 'Contraseña actualizada correctamente'
        ], 200);
    }

    private function notificarCambioPassword(User $usuario): void
    {
        NotificadorEfsrt::enviar(
            $usuario,
            'clave',
            'Contraseña actualizada',
            'La contraseña de tu cuenta EFSRT fue cambiada correctamente.',
            'Perfil'
        );
    }
}
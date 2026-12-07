<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;

class PasswordResetController extends Controller
{
    public function sendLink(Request $request)
    {
        $request->validate([
            'correo' => 'required|email|max:150',
        ]);

        Password::sendResetLink($request->only('correo'));

        return response()->json([
            'success' => true,
            'message' => 'Si el correo está asociado a una cuenta, recibirás instrucciones para restablecer la contraseña.',
        ]);
    }

    public function reset(Request $request)
    {
        $request->validate([
            'correo' => 'required|email|max:150',
            'token' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $status = Password::reset(
            $request->only('correo', 'token', 'password', 'password_confirmation'),
            function (User $user, string $password) {
                $user->forceFill([
                    'contrasena_hash' => Hash::make($password),
                ])->save();

                $user->tokens()->delete();
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'success' => false,
                'message' => 'El enlace de recuperación no es válido o ya venció. Solicita uno nuevo.',
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'La contraseña se restableció correctamente. Ya puedes iniciar sesión.',
        ]);
    }
}

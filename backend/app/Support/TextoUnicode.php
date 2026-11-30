<?php

namespace App\Support;

use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Normalizer;

class TextoUnicode
{
    public static function normalizarCampos(Request $request, array $campos): void
    {
        $datos = [];

        foreach ($campos as $campo) {
            $valor = $request->input($campo);
            if (!is_string($valor)) {
                continue;
            }

            $normalizado = Normalizer::normalize($valor, Normalizer::FORM_C);
            if (!is_string($normalizado)) {
                throw ValidationException::withMessages([
                    $campo => 'El texto debe tener una codificación Unicode válida.',
                ]);
            }

            $datos[$campo] = $normalizado;
        }

        if ($datos) {
            $request->merge($datos);
        }
    }
}

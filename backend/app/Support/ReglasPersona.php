<?php

namespace App\Support;

final class ReglasPersona
{
    public const REGEX_NOMBRE = "/^[\\p{L}\\p{M}]+(?:[ '\\x{2019}-][\\p{L}\\p{M}]+)*$/u";

    public static function mensajes(): array
    {
        return [
            'dni.required' => 'El DNI es obligatorio.',
            'dni.digits' => 'El DNI debe tener exactamente 8 dígitos.',
            'dni.regex' => 'El DNI solo puede contener 8 dígitos.',
            'dni.unique' => 'Este DNI ya está registrado.',
            'name.required' => 'Los nombres son obligatorios.',
            'name.required_without' => 'Los nombres son obligatorios.',
            'name.regex' => 'Los nombres solo deben contener letras, espacios, guiones o apóstrofos.',
            'nombres.required' => 'Los nombres son obligatorios.',
            'nombres.required_without' => 'Los nombres son obligatorios.',
            'nombres.regex' => 'Los nombres solo deben contener letras, espacios, guiones o apóstrofos.',
            'nombre.regex' => 'El nombre solo debe contener letras, espacios, guiones o apóstrofos.',
            'supervisor_empresa_nombre.regex' => 'El nombre del representante solo debe contener letras, espacios, guiones o apóstrofos.',
            'apellidos.required' => 'Los apellidos son obligatorios.',
            'apellidos.regex' => 'Los apellidos solo deben contener letras, espacios, guiones o apóstrofos.',
            'correo.required' => 'El correo es obligatorio.',
            'correo.email' => 'Ingresa un correo electrónico válido.',
            'correo.unique' => 'Este correo ya está registrado.',
            'telefono.required' => 'El celular es obligatorio.',
            'telefono.regex' => 'El celular debe contener exactamente 9 dígitos.',
            'direccion.required' => 'La dirección es obligatoria.',
            'estado.required' => 'El estado es obligatorio.',
            'programa_estudios.required' => 'El programa de estudios es obligatorio.',
        ];
    }
}

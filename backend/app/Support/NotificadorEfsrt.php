<?php

namespace App\Support;

use App\Models\User;
use App\Notifications\EventoEfsrt;

class NotificadorEfsrt
{
    public static function enviar(
        User $usuario,
        string $categoria,
        string $titulo,
        string $detalle,
        string $vista
    ): void {
        $preferencias = $usuario->preferencias_notificaciones ?? [];
        if (($preferencias[$categoria] ?? true) === false) {
            return;
        }

        $usuario->notify(new EventoEfsrt($categoria, $titulo, $detalle, $vista));
    }

    public static function enviarAUsuarios(
        iterable $usuarios,
        int $idActor,
        string $categoria,
        string $titulo,
        string $detalle,
        string $vista
    ): void {
        $enviados = [];
        foreach ($usuarios as $usuario) {
            $idUsuario = (int) $usuario->getAuthIdentifier();
            if ($idUsuario === $idActor || isset($enviados[$idUsuario])) {
                continue;
            }
            $enviados[$idUsuario] = true;
            self::enviar($usuario, $categoria, $titulo, $detalle, $vista);
        }
    }
}

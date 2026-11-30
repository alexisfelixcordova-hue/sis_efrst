<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

class EventoEfsrt extends Notification
{
    public function __construct(
        private readonly string $categoria,
        private readonly string $titulo,
        private readonly string $detalle,
        private readonly string $vista
    ) {}

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toDatabase($notifiable): array
    {
        return [
            'categoria' => $this->categoria,
            'titulo' => $this->titulo,
            'detalle' => $this->detalle,
            'vista' => $this->vista,
        ];
    }
}

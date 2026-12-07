<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class UserPasswordResetNotification extends ResetPassword
{
    public function toMail($notifiable): MailMessage
    {
        $query = http_build_query([
            'token' => $this->token,
            'correo' => $notifiable->getEmailForPasswordReset(),
        ]);
        $url = rtrim(config('app.frontend_url'), '/').'/?'.$query;

        return (new MailMessage)
            ->subject('Restablecimiento de contraseña')
            ->greeting('Hola, '.$notifiable->nombres)
            ->line('Recibimos una solicitud para restablecer la contraseña de tu cuenta.')
            ->action('Restablecer contraseña', $url)
            ->line('Este enlace vence en '.config('auth.passwords.users.expire').' minutos.')
            ->line('Si no solicitaste este cambio, puedes ignorar este mensaje.');
    }
}

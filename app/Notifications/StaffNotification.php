<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class StaffNotification extends Notification
{
    public function __construct(private string $message, private string $url, private string $kind) {}

    public function via(object $notifiable): array
    {
        return config('mail.workflow_notifications') ? ['database', 'mail'] : ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return ['message' => $this->message, 'url' => $this->url, 'kind' => $this->kind];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Newsroom workflow update')
            ->line($this->message)
            ->action('Open newsroom', url($this->url));
    }
}

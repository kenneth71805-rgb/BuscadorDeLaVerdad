<?php

use App\Models\User;
use App\Notifications\StaffNotification;

it('keeps workflow emails disabled unless explicitly enabled', function () {
    $user = User::factory()->make();
    $notification = new StaffNotification('An article needs review.', '/articles/12', 'review');

    config(['mail.workflow_notifications' => false]);
    expect($notification->via($user))->toBe(['database']);

    config(['mail.workflow_notifications' => true]);
    expect($notification->via($user))->toBe(['database', 'mail']);

    $mail = $notification->toMail($user);
    expect($mail->subject)->toBe('Newsroom workflow update')
        ->and($mail->actionText)->toBe('Open newsroom')
        ->and($mail->actionUrl)->toBe(url('/articles/12'));
});

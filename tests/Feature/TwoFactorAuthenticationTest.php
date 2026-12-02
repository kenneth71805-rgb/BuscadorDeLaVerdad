<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use PragmaRX\Google2FA\Google2FA;

it('requires a fresh authenticator code before establishing a staff session', function () {
    $google2fa = app(Google2FA::class);
    $secret = $google2fa->generateSecretKey();
    $user = User::factory()->admin()->create();
    $user->forceFill(['two_factor_secret' => $secret, 'two_factor_confirmed_at' => now()])->save();
    $code = $google2fa->getCurrentOtp($secret);

    $this->post('/login', ['email' => $user->email, 'password' => 'password'])
        ->assertRedirect('/two-factor-challenge');
    $this->assertGuest();
    $this->get('/two-factor-challenge')->assertInertia(fn (Assert $page) => $page->component('auth/two-factor-challenge'));

    $this->post('/two-factor-challenge', ['code' => $code])->assertRedirect('/dashboard');
    $this->assertAuthenticatedAs($user);

    $this->post('/logout');
    $this->post('/login', ['email' => $user->email, 'password' => 'password'])
        ->assertRedirect('/two-factor-challenge');
    $this->post('/two-factor-challenge', ['code' => $code])->assertSessionHasErrors('code');
    $this->assertGuest();
});

it('encrypts the TOTP secret and enables two-factor authentication only after verification', function () {
    $user = User::factory()->admin()->create();
    $google2fa = app(Google2FA::class);

    $this->actingAs($user)->post('/settings/security/setup', ['password' => 'password'])
        ->assertRedirect('/settings/security');

    $secret = session('two_factor.setup_secret');
    expect($secret)->toBeString();
    $this->get('/settings/security')->assertInertia(fn (Assert $page) => $page
        ->component('settings/security')
        ->where('enabled', false)
        ->where('pending_secret', $secret));

    $this->post('/settings/security/enable', ['code' => $google2fa->getCurrentOtp($secret)])
        ->assertRedirect('/settings/security');

    $user->refresh();
    expect($user->two_factor_secret)->toBe($secret)
        ->and($user->two_factor_confirmed_at)->not->toBeNull()
        ->and(DB::table('users')->where('id', $user->id)->value('two_factor_secret'))->not->toBe($secret)
        ->and(session('two_factor.setup_secret'))->toBeNull();
});

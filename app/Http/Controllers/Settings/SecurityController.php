<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use PragmaRX\Google2FA\Google2FA;

class SecurityController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('settings/security', [
            'enabled' => $user->two_factor_secret !== null && $user->two_factor_confirmed_at !== null,
            'pending_secret' => $user->two_factor_confirmed_at ? null : $request->session()->get('two_factor.setup_secret'),
            'status' => $request->session()->get('status'),
        ]);
    }

    public function setup(Request $request, Google2FA $google2fa): RedirectResponse
    {
        $request->validate(['password' => ['required', 'current_password']]);
        $user = $request->user();
        if ($user->two_factor_confirmed_at) {
            throw ValidationException::withMessages(['password' => 'Two-factor authentication is already enabled.']);
        }

        $request->session()->put('two_factor.setup_secret', $google2fa->generateSecretKey());

        return to_route('security.edit')->with('status', 'Add this account to an authenticator app, then verify its code.');
    }

    public function enable(Request $request, Google2FA $google2fa): RedirectResponse
    {
        $data = $request->validate(['code' => ['required', 'digits:6']]);
        $secret = $request->session()->get('two_factor.setup_secret');

        if (! is_string($secret)) {
            throw ValidationException::withMessages(['code' => 'Start setup again to generate a new authenticator secret.']);
        }

        if (! $google2fa->verifyKey($secret, $data['code'])) {
            throw ValidationException::withMessages(['code' => 'That authenticator code is invalid or expired.']);
        }

        $user = $request->user();
        $user->forceFill([
            'two_factor_secret' => $secret,
            'two_factor_confirmed_at' => now(),
            'two_factor_last_used' => $google2fa->getTimestamp(),
        ])->save();
        $request->session()->forget('two_factor.setup_secret');
        AuditLog::record('user.two_factor_enabled', $user, [], $user);

        return to_route('security.edit')->with('status', 'Two-factor authentication is enabled.');
    }

    public function disable(Request $request, Google2FA $google2fa): RedirectResponse
    {
        $data = $request->validate([
            'password' => ['required', 'current_password'],
            'code' => ['required', 'digits:6'],
        ]);
        $user = $request->user();
        if (! $user->two_factor_secret || ! $user->two_factor_confirmed_at
            || $google2fa->verifyKeyNewer($user->two_factor_secret, $data['code'], $user->two_factor_last_used) === false) {
            throw ValidationException::withMessages(['code' => 'That authenticator code is invalid or has already been used.']);
        }

        $user->forceFill([
            'two_factor_secret' => null,
            'two_factor_confirmed_at' => null,
            'two_factor_last_used' => null,
        ])->save();
        $request->session()->forget('two_factor.setup_secret');
        AuditLog::record('user.two_factor_disabled', $user, [], $user);

        return to_route('security.edit')->with('status', 'Two-factor authentication is disabled.');
    }
}

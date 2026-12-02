<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use PragmaRX\Google2FA\Google2FA;

class TwoFactorChallengeController extends Controller
{
    public function create(Request $request): Response|RedirectResponse
    {
        if (! $this->pendingUser($request)) {
            $this->clearChallenge($request);

            return redirect()->route('login');
        }

        return Inertia::render('auth/two-factor-challenge');
    }

    public function store(Request $request, Google2FA $google2fa): RedirectResponse
    {
        $data = $request->validate(['code' => ['required', 'digits:6']]);
        $user = $this->pendingUser($request);
        if (! $user) {
            $this->clearChallenge($request);

            return redirect()->route('login');
        }

        $timestamp = $google2fa->verifyKeyNewer(
            $user->two_factor_secret,
            $data['code'],
            $user->two_factor_last_used,
        );
        if ($timestamp === false) {
            throw ValidationException::withMessages(['code' => 'That authenticator code is invalid or has already been used.']);
        }

        $user->two_factor_last_used = is_int($timestamp) ? $timestamp : $google2fa->getTimestamp();
        $user->save();
        $remember = (bool) $request->session()->get('two_factor.remember', false);
        $this->clearChallenge($request);
        Auth::guard('web')->login($user, $remember);
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard', absolute: false));
    }

    private function pendingUser(Request $request): ?User
    {
        $id = $request->session()->get('two_factor.login_user_id');
        if (! is_numeric($id)) {
            return null;
        }

        return User::query()->whereKey((int) $id)->where('is_active', true)
            ->whereNotNull('two_factor_secret')->whereNotNull('two_factor_confirmed_at')->first();
    }

    private function clearChallenge(Request $request): void
    {
        $request->session()->forget(['two_factor.login_user_id', 'two_factor.remember']);
    }
}

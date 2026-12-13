<?php

namespace App\Http\Controllers\Settings;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Models\Category;
use App\Models\User;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $sections = $user->categories()->orderBy('sort_order')->get(['categories.id', 'categories.name']);

        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $user instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
            'accountDetails' => [
                'roleLabel' => $user->role?->label(),
                'sections' => $sections->map(fn (Category $category): array => [
                    'id' => $category->id,
                    'name' => $category->name,
                ])->all(),
            ],
            'deleteAccountBlockedReason' => $this->accountDeletionBlockedReason($user),
        ]);
    }

    /**
     * Update the user's profile settings.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        return to_route('profile.edit');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        DB::transaction(function () use ($user): void {
            $blockedReason = $this->accountDeletionBlockedReason($user, true);
            if ($blockedReason !== null) {
                throw ValidationException::withMessages(['account' => $blockedReason]);
            }

            Auth::logout();
            $user->delete();
        });

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }

    private function accountDeletionBlockedReason(User $user, bool $lockAdminRows = false): ?string
    {
        if ($user->role === Role::Admin && $user->is_active) {
            $activeAdmins = User::query()->where('role', Role::Admin->value)->where('is_active', true);
            $activeAdminCount = $lockAdminRows
                ? $activeAdmins->lockForUpdate()->get(['id'])->count()
                : $activeAdmins->count();

            if ($activeAdminCount <= 1) {
                return 'The last active Admin account cannot be deleted. Assign another active Admin first.';
            }
        }

        $hasAuthoredArticles = DB::table('articles')->where('author_id', $user->id)->exists();
        $hasUploadedMedia = DB::table('media')->where('uploader_id', $user->id)->exists();
        $hasAssignments = DB::table('assignments')
            ->where('assigned_to', $user->id)
            ->orWhere('created_by', $user->id)
            ->exists();
        $hasRequestedCorrections = DB::table('article_revisions')->where('requested_by', $user->id)->exists();

        if ($hasAuthoredArticles || $hasUploadedMedia || $hasAssignments || $hasRequestedCorrections) {
            return 'This account is still referenced by article bylines, uploaded media, assignments, or correction requests. Reassign or resolve those records before deleting the account.';
        }

        return null;
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Requests\StaffRequest;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string'],
            'role' => ['nullable', Rule::in(['all', ...array_map(fn (Role $role) => $role->value, Role::cases())])],
            'status' => ['nullable', Rule::in(['all', 'active', 'inactive'])],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'sort' => ['nullable', Rule::in(['name', 'role', 'status', 'created_at'])],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
        ]);
        $q = trim((string) ($validated['q'] ?? ''));
        $role = $validated['role'] ?? 'all';
        $status = $validated['status'] ?? 'all';
        $categoryId = (string) ($validated['category_id'] ?? '');
        $sort = $validated['sort'] ?? 'name';
        $direction = $validated['direction'] ?? 'asc';

        $staffQuery = User::query()->whereNotNull('role')->with('categories:id,name')
            ->when($q !== '', fn (Builder $query) => $query->where(fn (Builder $query) => $query
                ->where('name', 'like', "%{$q}%")
                ->orWhere('email', 'like', "%{$q}%")))
            ->when($role !== 'all', fn (Builder $query) => $query->where('role', $role))
            ->when($status === 'active', fn (Builder $query) => $query->where('is_active', true))
            ->when($status === 'inactive', fn (Builder $query) => $query->where('is_active', false))
            ->when($categoryId !== '', fn (Builder $query) => $query->whereHas(
                'categories',
                fn (Builder $categories) => $categories->whereKey((int) $categoryId),
            ));

        if ($sort === 'role') {
            $staffQuery->orderByRaw("CASE role WHEN 'admin' THEN 0 WHEN 'editor_in_chief' THEN 1 WHEN 'category_head' THEN 2 WHEN 'editorial_board' THEN 3 ELSE 4 END {$direction}");
        } elseif ($sort === 'status') {
            $staffQuery->orderBy('is_active', $direction === 'asc' ? 'desc' : 'asc');
        } else {
            $staffQuery->orderBy($sort, $direction);
        }

        $activeAdminCount = User::query()->where('role', Role::Admin->value)->where('is_active', true)->count();
        $staff = $staffQuery->orderBy('id')->paginate(20)->withQueryString()
            ->through(function (User $user) use ($request, $activeAdminCount) {
                $blockedReason = $request->user()->is($user)
                    ? 'self'
                    : ($user->role === Role::Admin && $user->is_active && $activeAdminCount <= 1 ? 'last_admin' : null);

                return $this->present($user) + [
                    'created_at' => $user->created_at?->toIso8601String(),
                    'deactivate_blocked_reason' => $blockedReason,
                ];
            });

        $summary = User::query()->whereNotNull('role')
            ->selectRaw('COUNT(*) as total')
            ->selectRaw('COALESCE(SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END), 0) as active')
            ->selectRaw('COALESCE(SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END), 0) as inactive')
            ->selectRaw('COALESCE(SUM(CASE WHEN role = ? THEN 1 ELSE 0 END), 0) as admins', [Role::Admin->value])
            ->first();

        return Inertia::render('admin/staff/index', [
            'staff' => $staff,
            'filters' => [
                'q' => $q,
                'role' => $role,
                'status' => $status,
                'category_id' => $categoryId,
                'sort' => $sort,
                'direction' => $direction,
            ],
            'summary' => [
                'total' => (int) $summary->total,
                'active' => (int) $summary->active,
                'inactive' => (int) $summary->inactive,
                'admins' => (int) $summary->admins,
            ],
            'roles' => collect(Role::cases())->map(fn (Role $role) => ['value' => $role->value, 'label' => $role->label()])->all(),
            'categories' => Category::query()->orderBy('sort_order')->get(['id', 'name']),
            'display_timezone' => config('app.display_timezone'),
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/staff/create', $this->formOptions());
    }

    public function store(StaffRequest $request)
    {
        $data = $request->validated();

        $user = DB::transaction(function () use ($data, $request) {
            $user = new User([
                'name' => $data['name'],
                'email' => $data['email'],
                'username' => $data['username'],
                'password' => $data['password'],
            ]);
            $user->forceFill($this->privileged($data) + ['email_verified_at' => now()])->save();
            $user->categories()->sync($this->categoryIds($data));

            AuditLog::record('staff.created', $user, ['role' => $data['role']], $request->user());

            return $user;
        });

        return redirect()->route('admin.staff.index')->with('success', "Account created for {$user->name}.");
    }

    public function edit(User $user)
    {
        abort_if($user->role === null, 404);

        return Inertia::render('admin/staff/edit', ['member' => $this->present($user->load('categories:id,name'), true)]
            + $this->formOptions());
    }

    public function update(StaffRequest $request, User $user)
    {
        abort_if($user->role === null, 404);
        $data = $request->validated();
        $new = $this->privileged($data);

        $this->guardSelfAndLastAdmin($request->user(), $user, $new);

        DB::transaction(function () use ($data, $new, $user, $request) {
            $before = $user->only(['role', 'is_active', 'position', 'can_override', 'can_publish']);
            $beforeCats = $user->categories()->pluck('categories.id')->sort()->values()->all();

            $user->forceFill(['name' => $data['name'], 'email' => $data['email'], 'username' => $data['username']] + $new);
            if (! empty($data['password'])) {
                $user->password = $data['password'];
                $user->setRememberToken(Str::random(60)); // signs out "remember me" logins too
            }
            $user->save();
            $user->categories()->sync($this->categoryIds($data));

            $changes = [];
            foreach ($new as $key => $value) {
                $old = $before[$key] instanceof Role ? $before[$key]->value : $before[$key];
                $value = $value instanceof Role ? $value->value : $value;
                if ($old !== $value) {
                    $changes[$key] = ['from' => $old, 'to' => $value];
                }
            }
            if ($beforeCats !== collect($this->categoryIds($data))->sort()->values()->all()) {
                $changes['categories'] = true;
            }
            if (! empty($data['password'])) {
                $changes['password_reset'] = true;
            }

            AuditLog::record('staff.updated', $user, $changes, $request->user());
        });

        if ((! $user->is_active || ! empty($data['password'])) && config('session.driver') === 'database') {
            DB::table('sessions')->where('user_id', $user->id)->delete(); // revoke live sessions
        }

        return redirect()->route('admin.staff.index')->with('success', "{$user->name} updated.");
    }

    public function archive(Request $request, User $user)
    {
        abort_if($user->role === null, 404);
        $data = $request->validate(['archived' => ['required', 'boolean']]);
        $new = ['role' => $user->role, 'is_active' => ! $data['archived']];

        $this->guardSelfAndLastAdmin($request->user(), $user, $new);

        $user->is_active = $new['is_active'];
        $user->save();
        AuditLog::record(
            $data['archived'] ? 'staff.deactivated' : 'staff.reactivated',
            $user,
            ['is_active' => $user->is_active],
            $request->user(),
        );

        if ($data['archived'] && config('session.driver') === 'database') {
            DB::table('sessions')->where('user_id', $user->id)->delete();
        }

        return back()->with('success', $data['archived'] ? "{$user->name} deactivated." : "{$user->name} reactivated.");
    }

    /** Fields that only an Admin may set; never mass-assignable. */
    private function privileged(array $data): array
    {
        $role = Role::from($data['role']);

        return [
            'role' => $role,
            'is_active' => (bool) $data['is_active'],
            'position' => $data['position'] ?? null,
            'can_override' => $role === Role::Admin && ! empty($data['can_override']),
            'can_publish' => in_array($role, [Role::CategoryHead, Role::EditorialBoard], true) && ! empty($data['can_publish']),
        ];
    }

    private function categoryIds(array $data): array
    {
        $role = Role::from($data['role']);

        return in_array($role, [Role::CategoryHead, Role::EditorialBoard], true)
            ? array_values($data['category_ids'] ?? [])
            : [];
    }

    private function guardSelfAndLastAdmin(User $actor, User $target, array $new): void
    {
        if ($actor->is($target) && ($new['role'] !== $target->role || ! $new['is_active'])) {
            throw ValidationException::withMessages(['role' => 'You cannot change your own role or deactivate your own account.']);
        }

        $losesAdmin = $target->role === Role::Admin && $target->is_active
            && ($new['role'] !== Role::Admin || ! $new['is_active']);

        if ($losesAdmin && User::where('role', Role::Admin->value)->where('is_active', true)->count() <= 1) {
            throw ValidationException::withMessages(['role' => 'This is the last active Admin and cannot be demoted or deactivated.']);
        }
    }

    private function formOptions(): array
    {
        return [
            'roles' => collect(Role::cases())->map(fn (Role $r) => ['value' => $r->value, 'label' => $r->label()]),
            'categories' => Category::orderBy('sort_order')->get(['id', 'name']),
        ];
    }

    private function present(User $u, bool $detail = false): array
    {
        $row = [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'username' => $u->username,
            'role' => $u->role?->value,
            'role_label' => $u->role?->label(),
            'position' => $u->position,
            'is_active' => $u->is_active,
            'categories' => $u->categories->pluck('name')->all(),
        ];

        return $detail ? $row + [
            'category_ids' => $u->categories->pluck('id')->all(),
            'can_override' => $u->can_override,
            'can_publish' => $u->can_publish,
        ] : $row;
    }
}

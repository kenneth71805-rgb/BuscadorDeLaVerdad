import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { KeyRound, ShieldCheck, Users } from 'lucide-react';
import { FormEventHandler } from 'react';

export type StaffMember = {
    id: number;
    name: string;
    email: string;
    username: string;
    role: string | null;
    position: string | null;
    is_active: boolean;
    category_ids: number[];
    can_override: boolean;
    can_publish: boolean;
};

type Props = {
    member?: StaffMember;
    roles: { value: string; label: string }[];
    categories: { id: number; name: string }[];
};

type FormData = {
    name: string;
    email: string;
    username: string;
    role: string;
    position: string;
    is_active: boolean;
    can_override: boolean;
    can_publish: boolean;
    category_ids: number[];
    password: string;
};

export default function StaffForm({ member, roles, categories }: Props) {
    const { data, setData, post, put, processing, errors } = useForm<FormData>({
        name: member?.name ?? '',
        email: member?.email ?? '',
        username: member?.username ?? '',
        role: member?.role ?? 'category_head',
        position: member?.position ?? '',
        is_active: member?.is_active ?? true,
        can_override: member?.can_override ?? false,
        can_publish: member?.can_publish ?? false,
        category_ids: member?.category_ids ?? [],
        password: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (member) {
            put(route('admin.staff.update', member.id));
        } else {
            post(route('admin.staff.store'));
        }
    };

    const toggleCategory = (id: number) =>
        setData('category_ids', data.category_ids.includes(id) ? data.category_ids.filter((c) => c !== id) : [...data.category_ids, id]);

    return (
        <form onSubmit={submit} className="grid max-w-6xl gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.85fr)]">
            <section className="border-border/80 bg-card grid content-start gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                <div className="border-border flex items-start gap-3 border-b pb-4">
                    <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                        <Users className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Account details</p>
                        <h2 className="font-display mt-1 text-xl font-semibold">Who is joining the newsroom?</h2>
                    </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Full name</Label>
                        <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                        <InputError message={errors.name} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} required />
                        <InputError message={errors.email} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="username">Username</Label>
                        <Input id="username" value={data.username} onChange={(e) => setData('username', e.target.value.toLowerCase())} required />
                        <InputError message={errors.username} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="role">Role</Label>
                        <select
                            id="role"
                            value={data.role}
                            onChange={(e) => setData('role', e.target.value)}
                            className="border-input bg-background h-11 rounded-xl border px-3.5 text-sm"
                        >
                            {roles.map((r) => (
                                <option key={r.value} value={r.value}>
                                    {r.label}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.role} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="position">Position title (optional)</Label>
                        <Input id="position" value={data.position} onChange={(e) => setData('position', e.target.value)} />
                        <InputError message={errors.position} />
                    </div>
                </div>
            </section>

            <aside className="grid content-start gap-5">
                {(data.role === 'category_head' || data.role === 'editorial_board') && (
                    <fieldset className="border-border/80 bg-card grid gap-4 rounded-2xl border p-5 shadow-sm sm:p-6">
                        <legend className="sr-only">Section access</legend>
                        <div className="border-border flex items-start gap-3 border-b pb-4">
                            <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                                <ShieldCheck className="size-5" aria-hidden="true" />
                            </span>
                            <div>
                                <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Permissions</p>
                                <h2 className="font-display mt-1 text-xl font-semibold">Section access</h2>
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <p className="text-sm font-semibold">Assigned sections</p>
                            {categories.length > 0 ? (
                                categories.map((c) => (
                                    <label
                                        key={c.id}
                                        className="border-border hover:bg-accent/40 flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-sm transition-colors"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={data.category_ids.includes(c.id)}
                                            onChange={() => toggleCategory(c.id)}
                                            className="accent-primary size-4"
                                        />
                                        {c.name}
                                    </label>
                                ))
                            ) : (
                                <p className="text-muted-foreground bg-muted/60 rounded-xl p-3 text-sm">No sections are available yet.</p>
                            )}
                            <InputError message={errors.category_ids} />
                        </div>
                        <label className="border-border flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm">
                            <input
                                type="checkbox"
                                checked={data.can_publish}
                                onChange={(e) => setData('can_publish', e.target.checked)}
                                className="accent-primary mt-0.5 size-4 shrink-0"
                            />
                            <span>
                                <span className="font-semibold">May publish approved articles directly</span>
                                <span className="text-muted-foreground mt-1 block text-xs">Limits publishing access to the assigned sections.</span>
                            </span>
                        </label>
                    </fieldset>
                )}

                {data.role === 'admin' && (
                    <section className="border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
                        <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Elevated access</p>
                        <h2 className="font-display mt-1 text-xl font-semibold">Admin permissions</h2>
                        <label className="border-border mt-4 flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm">
                            <input
                                type="checkbox"
                                checked={data.can_override}
                                onChange={(e) => setData('can_override', e.target.checked)}
                                className="accent-primary mt-0.5 size-4 shrink-0"
                            />
                            <span>
                                <span className="font-semibold">May override editorial decisions</span>
                                <span className="text-muted-foreground mt-1 block text-xs">
                                    A reason is always required, and the action is logged.
                                </span>
                            </span>
                        </label>
                    </section>
                )}

                <section className="border-border/80 bg-card grid gap-4 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="flex items-start gap-3">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <KeyRound className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Sign-in</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Account security</h2>
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="password">{member ? 'New password (leave blank to keep current)' : 'Temporary password'}</Label>
                        <Input
                            id="password"
                            type="password"
                            autoComplete="new-password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            required={!member}
                        />
                        <p className="text-muted-foreground text-xs leading-relaxed">
                            At least 12 characters with letters and numbers. Share it in person, not by chat.
                        </p>
                        <InputError message={errors.password} />
                    </div>
                    <label className="border-border flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-sm">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            className="accent-primary size-4"
                        />
                        Account is active
                    </label>
                </section>

                <div className="border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                    <Button type="submit" disabled={processing} className="w-full">
                        {member ? 'Save changes' : 'Create account'}
                    </Button>
                </div>
            </aside>
        </form>
    );
}

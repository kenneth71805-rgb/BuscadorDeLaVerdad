import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { Archive, Camera, CircleCheck, ExternalLink, ListOrdered, Users } from 'lucide-react';
import { FormEventHandler } from 'react';

export type ProfileData = {
    id: number;
    name: string;
    position: string;
    category_id: number | null;
    bio: string | null;
    link_url: string | null;
    sort_order: number;
    is_public: boolean;
    archived: boolean;
    photo_url?: string | null;
};

type FormData = {
    name: string;
    position: string;
    category_id: number | '';
    bio: string;
    link_url: string;
    sort_order: number;
    is_public: boolean;
    archived: boolean;
    photo: File | null;
    remove_photo: boolean;
    _method: string;
};

export default function ProfileForm({ profile, categories }: { profile?: ProfileData; categories: { id: number; name: string }[] }) {
    const { data, setData, post, processing, errors } = useForm<FormData>({
        name: profile?.name ?? '',
        position: profile?.position ?? '',
        category_id: profile?.category_id ?? '',
        bio: profile?.bio ?? '',
        link_url: profile?.link_url ?? '',
        sort_order: profile?.sort_order ?? 0,
        is_public: profile?.is_public ?? false,
        archived: profile?.archived ?? false,
        photo: null,
        remove_photo: false,
        _method: profile ? 'put' : 'post',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        // Files need multipart; browsers cannot send PUT with files, so Laravel reads the _method field.
        if (profile) post(route('admin.profiles.update', profile.id), { forceFormData: true });
        else post(route('admin.profiles.store'), { forceFormData: true });
    };

    return (
        <form onSubmit={submit} className="grid max-w-6xl gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.8fr)]">
            <div className="grid content-start gap-5">
                <section className="border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border mb-5 flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <Users className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Public-facing details</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Editorial identity</h2>
                            <p className="text-muted-foreground mt-1 text-sm">How this person will appear on the About page.</p>
                        </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} required maxLength={120} />
                            <InputError message={errors.name} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="position">Position</Label>
                            <Input
                                id="position"
                                value={data.position}
                                onChange={(e) => setData('position', e.target.value)}
                                required
                                maxLength={120}
                                placeholder="e.g. Head"
                            />
                            <InputError message={errors.position} />
                        </div>
                        <div className="grid gap-2 sm:col-span-2">
                            <Label htmlFor="category_id">Section (optional)</Label>
                            <select
                                id="category_id"
                                value={data.category_id}
                                onChange={(e) => setData('category_id', e.target.value === '' ? '' : Number(e.target.value))}
                                className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                            >
                                <option value="">None</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            <p className="text-muted-foreground text-xs">
                                A position named “Head” appears as “Head of [section]” on the public page.
                            </p>
                            <InputError message={errors.category_id} />
                        </div>
                        <div className="grid gap-2 sm:col-span-2">
                            <div className="flex items-center justify-between gap-3">
                                <Label htmlFor="bio">Profile information</Label>
                                <span className="text-muted-foreground text-xs tabular-nums">{data.bio.length}/2000</span>
                            </div>
                            <textarea
                                id="bio"
                                value={data.bio}
                                onChange={(e) => setData('bio', e.target.value)}
                                rows={5}
                                maxLength={2000}
                                className="border-input bg-background focus-visible:ring-ring w-full resize-y rounded-xl border px-3 py-2.5 text-sm leading-6 focus-visible:ring-2 focus-visible:outline-none"
                            />
                            <p className="text-muted-foreground text-xs">Visitors see this when they expand the profile card.</p>
                            <InputError message={errors.bio} />
                        </div>
                        <div className="grid gap-2 sm:col-span-2">
                            <Label htmlFor="link_url">Public link (optional)</Label>
                            <div className="relative">
                                <ExternalLink
                                    className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                                    aria-hidden="true"
                                />
                                <Input
                                    id="link_url"
                                    type="url"
                                    value={data.link_url}
                                    onChange={(e) => setData('link_url', e.target.value)}
                                    placeholder="https://example.com"
                                    className="pl-10"
                                />
                            </div>
                            <InputError message={errors.link_url} />
                        </div>
                    </div>
                </section>

                <section className="border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="mb-5 flex items-start gap-3">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <Camera className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Portrait</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Photo and consent</h2>
                            <p className="text-muted-foreground mt-1 text-sm">Use a clear portrait approved for publication.</p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="bg-muted border-border flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border">
                            {profile?.photo_url ? (
                                <img src={profile.photo_url} alt="Current portrait" className="h-full w-full object-cover" />
                            ) : (
                                <Camera className="text-muted-foreground size-8" aria-hidden="true" />
                            )}
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="photo">Portrait image</Label>
                            <input
                                id="photo"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(e) => setData('photo', e.target.files?.[0] ?? null)}
                                className="border-input bg-background file:bg-primary file:text-primary-foreground block w-full rounded-xl border p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:px-3 file:py-2 file:text-xs file:font-semibold"
                            />
                            <p className="text-muted-foreground text-xs">Optional · JPEG, PNG, or WebP</p>
                            {data.photo && <p className="text-muted-foreground truncate text-xs">{data.photo.name}</p>}
                            <InputError message={errors.photo} />
                        </div>
                    </div>
                    <p className="text-muted-foreground bg-muted/50 mt-5 rounded-xl px-4 py-3 text-xs leading-relaxed">
                        Only upload a portrait with the person&apos;s consent. It is shown publicly once the profile is approved.
                    </p>
                    {profile?.photo_url && (
                        <label className="border-border mt-4 flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm">
                            <input
                                type="checkbox"
                                checked={data.remove_photo}
                                onChange={(e) => setData('remove_photo', e.target.checked)}
                                className="accent-primary size-4"
                            />
                            Remove the current photo
                        </label>
                    )}
                </section>
            </div>

            <aside className="grid content-start gap-5">
                <section className="border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border mb-5 flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <ListOrdered className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Visibility</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Publishing controls</h2>
                        </div>
                    </div>

                    <div className="grid gap-5">
                        <div className="grid gap-2">
                            <Label htmlFor="sort_order">Display order</Label>
                            <Input
                                id="sort_order"
                                type="number"
                                min={0}
                                max={999}
                                value={data.sort_order}
                                onChange={(e) => setData('sort_order', Number(e.target.value))}
                            />
                            <p className="text-muted-foreground text-xs">Lower numbers appear first.</p>
                            <InputError message={errors.sort_order} />
                        </div>
                        <label className="border-border hover:bg-accent/40 flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors">
                            <input
                                type="checkbox"
                                checked={data.is_public}
                                onChange={(e) => setData('is_public', e.target.checked)}
                                className="accent-primary mt-0.5 size-4 shrink-0"
                            />
                            <span>
                                <span className="flex items-center gap-2 font-semibold">
                                    <CircleCheck className="text-primary size-4" aria-hidden="true" />
                                    Approved for publication
                                </span>
                                <span className="text-muted-foreground mt-1 block text-xs leading-relaxed">
                                    Show this profile on the public About page.
                                </span>
                            </span>
                        </label>
                        <label className="border-border hover:bg-accent/40 flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors">
                            <input
                                type="checkbox"
                                checked={data.archived}
                                onChange={(e) => setData('archived', e.target.checked)}
                                className="accent-primary mt-0.5 size-4 shrink-0"
                            />
                            <span>
                                <span className="flex items-center gap-2 font-semibold">
                                    <Archive className="text-muted-foreground size-4" aria-hidden="true" />
                                    Former member
                                </span>
                                <span className="text-muted-foreground mt-1 block text-xs leading-relaxed">
                                    Move to former members. Unapproved profiles stay hidden.
                                </span>
                            </span>
                        </label>
                    </div>
                </section>

                <p className="text-muted-foreground bg-muted/60 rounded-2xl px-4 py-4 text-xs leading-relaxed">
                    Profiles are public-facing. Do not enter private email addresses or phone numbers.
                </p>

                <div className="border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                    <Button type="submit" disabled={processing} className="w-full">
                        {profile ? 'Save changes' : 'Create profile'}
                    </Button>
                    <p className="text-muted-foreground mt-3 text-center text-xs">Changes appear on the About page after approval.</p>
                </div>
            </aside>
        </form>
    );
}

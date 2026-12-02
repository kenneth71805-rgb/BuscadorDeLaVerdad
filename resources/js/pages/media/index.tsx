import Flash from '@/components/flash';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ImagePlus, ShieldCheck, UploadCloud } from 'lucide-react';
import { FormEventHandler, useRef } from 'react';

type Item = {
    id: number;
    url: string;
    alt: string;
    caption: string | null;
    credit: string | null;
    credit_attribution: string | null;
    is_public: boolean;
    uploader: string;
    width: number;
    height: number;
    can_edit: boolean;
    can_delete: boolean;
    can_release: boolean;
};

type Props = { items: { data: Item[]; links: { url: string | null; label: string; active: boolean }[] } };

const pageLabel = (label: string) => label.replace('&laquo;', '«').replace('&raquo;', '»');

function Card({ item }: { item: Item }) {
    const errors = usePage().props.errors as Record<string, string>;

    const save: FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        router.put(
            route('media.update', item.id),
            { alt: String(f.get('alt')), caption: String(f.get('caption') ?? ''), credit: String(f.get('credit') ?? '') },
            { preserveScroll: true },
        );
    };

    return (
        <li className="border-border/80 bg-card flex flex-col gap-3 rounded-2xl border p-3 text-sm shadow-sm transition-shadow hover:shadow-md">
            <div className="bg-muted overflow-hidden rounded-xl">
                <img
                    src={item.url}
                    alt={item.alt}
                    className="aspect-[4/3] w-full rounded-none object-cover transition-transform duration-300 hover:scale-[1.02]"
                    loading="lazy"
                />
            </div>
            <p
                className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${item.is_public ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'}`}
            >
                {item.is_public && <ShieldCheck className="size-3.5" aria-hidden="true" />}
                {item.is_public ? 'Approved for public release' : 'Not approved · private'}
            </p>
            <p className="text-muted-foreground text-xs leading-relaxed">
                {item.uploader} · {item.width}×{item.height}
                {item.credit_attribution ? ` · ${item.credit_attribution}` : ''}
            </p>
            {item.caption && <p className="text-xs italic">{item.caption}</p>}

            {item.can_edit && (
                <details className="border-border rounded-xl border p-3">
                    <summary className="text-primary cursor-pointer text-xs font-semibold">Edit details</summary>
                    <form onSubmit={save} className="mt-2 grid gap-2">
                        <Input
                            name="alt"
                            defaultValue={item.alt}
                            placeholder="Description for screen readers"
                            required
                            maxLength={300}
                            aria-label="Alt text"
                        />
                        <Input name="caption" defaultValue={item.caption ?? ''} placeholder="Caption" maxLength={500} aria-label="Caption" />
                        <Input name="credit" defaultValue={item.credit ?? ''} placeholder="Photographer credit" maxLength={150} aria-label="Credit" />
                        <Button type="submit" size="sm" variant="outline">
                            Save
                        </Button>
                    </form>
                </details>
            )}

            <div className="mt-auto flex flex-wrap gap-2 border-t pt-3">
                {item.can_release && (
                    <Button
                        size="sm"
                        variant={item.is_public ? 'outline' : 'default'}
                        onClick={() => router.put(route('media.release', item.id), { public: !item.is_public }, { preserveScroll: true })}
                    >
                        {item.is_public ? 'Withdraw' : 'Approve for public'}
                    </Button>
                )}
                {item.can_delete && (
                    <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                            confirm('Delete this photo permanently?') && router.delete(route('media.destroy', item.id), { preserveScroll: true })
                        }
                    >
                        Delete
                    </Button>
                )}
            </div>
            <InputError message={errors.delete} />
        </li>
    );
}

export default function Index({ items }: Props) {
    const fileRef = useRef<HTMLInputElement>(null);
    const { data, setData, post, processing, errors, reset } = useForm<{ file: File | null; alt: string; caption: string; credit: string }>({
        file: null,
        alt: '',
        caption: '',
        credit: '',
    });

    const upload: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('media.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                if (fileRef.current) fileRef.current.value = '';
            },
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Media library', href: '/media' }]}>
            <Head title="Media library" />
            <div className="flex flex-col gap-5 p-4 sm:p-6">
                <WorkspacePageHeading
                    eyebrow="Photojournalism"
                    title="Media library"
                    description="Upload, describe, and approve newsroom photography for publication."
                    icon={ImagePlus}
                />
                <Flash />

                <form
                    onSubmit={upload}
                    className="border-border/80 bg-card grid max-w-5xl gap-5 rounded-2xl border p-5 shadow-sm sm:p-6 lg:grid-cols-2"
                >
                    <div className="flex items-start gap-3 lg:col-span-2">
                        <span className="bg-primary/8 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <UploadCloud className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 className="font-display text-xl font-semibold">Upload a photo</h2>
                            <p className="text-muted-foreground mt-1 text-xs">JPEG, PNG or WebP · up to 8 MB</p>
                        </div>
                    </div>
                    <div className="grid gap-2 lg:col-span-2">
                        <Label htmlFor="file">Photo (JPEG, PNG or WebP, up to 8 MB)</Label>
                        <input
                            id="file"
                            ref={fileRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => setData('file', e.target.files?.[0] ?? null)}
                            required
                            className="border-input bg-background file:bg-primary file:text-primary-foreground block w-full cursor-pointer rounded-xl border border-dashed p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:px-3 file:py-2 file:text-xs file:font-semibold"
                        />
                        <p className="text-muted-foreground text-xs">Choose a high-quality image. You can add its description and credit below.</p>
                        <InputError message={errors.file} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="alt">Description for screen readers (required)</Label>
                        <Input id="alt" value={data.alt} onChange={(e) => setData('alt', e.target.value)} required maxLength={300} />
                        <InputError message={errors.alt} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="caption">Caption</Label>
                        <Input id="caption" value={data.caption} onChange={(e) => setData('caption', e.target.value)} maxLength={500} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="credit">Photographer credit</Label>
                        <Input id="credit" value={data.credit} onChange={(e) => setData('credit', e.target.value)} maxLength={150} />
                    </div>
                    <p className="text-muted-foreground bg-muted/70 flex items-start gap-2 rounded-xl p-3 text-xs leading-relaxed lg:col-span-2">
                        <ShieldCheck className="text-primary mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        Uploads stay private until an editor approves them for public release. Location data and other hidden metadata are removed
                        automatically.
                    </p>
                    <div className="lg:col-span-2">
                        <Button type="submit" disabled={processing} className="w-full sm:w-auto">
                            <ImagePlus className="size-4" aria-hidden="true" /> {processing ? 'Uploading…' : 'Upload photo'}
                        </Button>
                    </div>
                </form>

                {items.data.length > 0 && (
                    <div className="flex flex-wrap items-end justify-between gap-2">
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Approved and private uploads</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Your photos</h2>
                        </div>
                        <p className="text-muted-foreground text-sm">
                            {items.data.length} {items.data.length === 1 ? 'photo' : 'photos'} on this page
                        </p>
                    </div>
                )}

                {items.data.length === 0 ? (
                    <div className="border-border/80 bg-card rounded-2xl border px-6 py-10 text-center shadow-sm">
                        <span className="bg-muted text-muted-foreground mx-auto flex size-12 items-center justify-center rounded-2xl">
                            <ImagePlus className="size-5" aria-hidden="true" />
                        </span>
                        <h2 className="font-display mt-3 text-xl font-semibold">No photos yet</h2>
                        <p className="text-muted-foreground mt-1 text-sm">Upload a photo to start building the media library.</p>
                    </div>
                ) : (
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {items.data.map((m) => (
                            <Card key={m.id} item={m} />
                        ))}
                    </ul>
                )}

                <nav aria-label="Pagination" className="flex flex-wrap gap-2 text-sm">
                    {items.links
                        .filter((l) => l.url)
                        .map((l) => (
                            <Link
                                key={l.label}
                                href={l.url!}
                                className={`rounded border px-3 py-1 ${l.active ? 'bg-primary text-primary-foreground' : ''}`}
                            >
                                {pageLabel(l.label)}
                            </Link>
                        ))}
                </nav>
            </div>
        </AppLayout>
    );
}

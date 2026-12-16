import Flash from '@/components/flash';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, ImagePlus, ShieldCheck, Trash2, UploadCloud } from 'lucide-react';
import { ChangeEventHandler, FormEventHandler, useRef, useState } from 'react';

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
const MAX_QUEUED_PHOTOS = 20;

type QueuedPhoto = {
    id: number;
    file: File;
    alt: string;
    caption: string;
    credit: string;
    status: 'queued' | 'uploading' | 'uploaded' | 'failed';
    error?: string;
};

function formatFileSize(bytes: number): string {
    return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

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
    const nextPhotoId = useRef(0);
    const [photos, setPhotos] = useState<QueuedPhoto[]>([]);
    const [queueError, setQueueError] = useState<string>();
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number }>();
    const pendingCount = photos.filter((photo) => photo.status !== 'uploaded').length;

    const selectPhotos: ChangeEventHandler<HTMLInputElement> = (event) => {
        const selectedFiles = Array.from(event.currentTarget.files ?? []);
        event.currentTarget.value = '';

        if (selectedFiles.length === 0) {
            return;
        }

        if (photos.length + selectedFiles.length > MAX_QUEUED_PHOTOS) {
            setQueueError(`You can queue up to ${MAX_QUEUED_PHOTOS} photos at a time. Remove some photos or upload the current queue first.`);
            return;
        }

        setQueueError(undefined);
        const newPhotos = selectedFiles.map((file) => ({
            id: ++nextPhotoId.current,
            file,
            alt: '',
            caption: '',
            credit: '',
            status: 'queued' as const,
        }));
        setPhotos((current) => [...current, ...newPhotos]);
    };

    const updatePhoto = (id: number, field: 'alt' | 'caption' | 'credit', value: string) => {
        setPhotos((current) => current.map((photo) => (photo.id === id ? { ...photo, [field]: value } : photo)));
    };

    const upload: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        if (uploading) {
            return;
        }

        const pendingPhotos = photos.filter((photo) => photo.status !== 'uploaded');
        if (pendingPhotos.length === 0 || pendingPhotos.some((photo) => !photo.alt.trim())) {
            return;
        }

        setUploading(true);
        setQueueError(undefined);

        const uploadNext = (index: number) => {
            const photo = pendingPhotos[index];
            if (!photo) {
                setUploading(false);
                setUploadProgress(undefined);
                return;
            }

            setUploadProgress({ current: index + 1, total: pendingPhotos.length });
            setPhotos((current) => current.map((queued) => (queued.id === photo.id ? { ...queued, status: 'uploading', error: undefined } : queued)));

            let resultHandled = false;
            router.post(
                route('media.store'),
                {
                    file: photo.file,
                    alt: photo.alt.trim(),
                    caption: photo.caption.trim(),
                    credit: photo.credit.trim(),
                },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => {
                        resultHandled = true;
                        setPhotos((current) => current.map((queued) => (queued.id === photo.id ? { ...queued, status: 'uploaded' } : queued)));
                    },
                    onError: (errors) => {
                        resultHandled = true;
                        const message = Object.values(errors).find((value): value is string => typeof value === 'string' && value.length > 0);
                        setPhotos((current) =>
                            current.map((queued) =>
                                queued.id === photo.id
                                    ? { ...queued, status: 'failed', error: message ?? 'This photo could not be uploaded. Try again.' }
                                    : queued,
                            ),
                        );
                    },
                    onFinish: () => {
                        if (!resultHandled) {
                            setPhotos((current) =>
                                current.map((queued) =>
                                    queued.id === photo.id
                                        ? { ...queued, status: 'failed', error: 'The upload was interrupted. Check your connection and try again.' }
                                        : queued,
                                ),
                            );
                        }

                        uploadNext(index + 1);
                    },
                },
            );
        };

        uploadNext(0);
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

                <form onSubmit={upload} className="border-border/80 bg-card grid max-w-5xl gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="flex items-start gap-3 lg:col-span-2">
                        <span className="bg-primary/8 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <UploadCloud className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 className="font-display text-xl font-semibold">Bulk photo upload</h2>
                            <p className="text-muted-foreground mt-1 text-xs">
                                Select up to {MAX_QUEUED_PHOTOS} JPEG, PNG or WebP photos. Each photo can be up to 8 MB.
                            </p>
                        </div>
                    </div>
                    <div className="grid gap-2 lg:col-span-2">
                        <Label htmlFor="files">Photos (select multiple)</Label>
                        <input
                            id="files"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            multiple
                            onChange={selectPhotos}
                            className="border-input bg-background file:bg-primary file:text-primary-foreground block w-full cursor-pointer rounded-xl border border-dashed p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:px-3 file:py-2 file:text-xs file:font-semibold"
                        />
                        <p className="text-muted-foreground text-xs">
                            Photos upload one at a time. Add a description for each photo; captions and photographer credits are optional.
                        </p>
                        <InputError message={queueError} />
                    </div>
                    {photos.length > 0 && (
                        <div className="grid gap-3 lg:col-span-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="font-semibold">
                                    {photos.length} {photos.length === 1 ? 'photo' : 'photos'} in the upload queue
                                </h3>
                                {uploading && uploadProgress && (
                                    <p className="text-muted-foreground text-xs" role="status">
                                        Uploading photo {uploadProgress.current} of {uploadProgress.total}
                                    </p>
                                )}
                            </div>
                            {photos.map((photo) => (
                                <section key={photo.id} className="border-border grid gap-3 rounded-xl border p-3 sm:p-4">
                                    <div className="flex min-w-0 items-center justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-2">
                                            {photo.status === 'uploaded' ? (
                                                <CheckCircle2 className="size-4 shrink-0 text-green-700" aria-hidden="true" />
                                            ) : photo.status === 'failed' ? (
                                                <AlertCircle className="text-destructive size-4 shrink-0" aria-hidden="true" />
                                            ) : (
                                                <ImagePlus className="text-primary size-4 shrink-0" aria-hidden="true" />
                                            )}
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">{photo.file.name}</p>
                                                <p className="text-muted-foreground text-xs">
                                                    {formatFileSize(photo.file.size)} ·{' '}
                                                    {photo.status === 'uploaded'
                                                        ? 'Uploaded'
                                                        : photo.status === 'failed'
                                                          ? 'Failed'
                                                          : photo.status === 'uploading'
                                                            ? 'Uploading…'
                                                            : 'Waiting'}
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            aria-label={`${photo.status === 'uploaded' ? 'Dismiss' : 'Remove'} ${photo.file.name}`}
                                            disabled={uploading}
                                            onClick={() => setPhotos((current) => current.filter((queued) => queued.id !== photo.id))}
                                        >
                                            <Trash2 className="size-4" aria-hidden="true" />
                                            {photo.status === 'uploaded' ? 'Dismiss' : 'Remove'}
                                        </Button>
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-3">
                                        <div className="grid content-start gap-2">
                                            <Label htmlFor={`photo-alt-${photo.id}`}>Description for screen readers (required)</Label>
                                            <Input
                                                id={`photo-alt-${photo.id}`}
                                                value={photo.alt}
                                                onChange={(event) => updatePhoto(photo.id, 'alt', event.target.value)}
                                                required={photo.status !== 'uploaded'}
                                                maxLength={300}
                                                disabled={uploading || photo.status === 'uploaded'}
                                            />
                                        </div>
                                        <div className="grid content-start gap-2">
                                            <Label htmlFor={`photo-caption-${photo.id}`}>Caption</Label>
                                            <Input
                                                id={`photo-caption-${photo.id}`}
                                                value={photo.caption}
                                                onChange={(event) => updatePhoto(photo.id, 'caption', event.target.value)}
                                                maxLength={500}
                                                disabled={uploading || photo.status === 'uploaded'}
                                            />
                                        </div>
                                        <div className="grid content-start gap-2">
                                            <Label htmlFor={`photo-credit-${photo.id}`}>Photographer credit</Label>
                                            <Input
                                                id={`photo-credit-${photo.id}`}
                                                value={photo.credit}
                                                onChange={(event) => updatePhoto(photo.id, 'credit', event.target.value)}
                                                maxLength={150}
                                                disabled={uploading || photo.status === 'uploaded'}
                                            />
                                        </div>
                                    </div>
                                    {photo.error && <InputError message={photo.error} />}
                                </section>
                            ))}
                        </div>
                    )}
                    <p className="text-muted-foreground bg-muted/70 flex items-start gap-2 rounded-xl p-3 text-xs leading-relaxed lg:col-span-2">
                        <ShieldCheck className="text-primary mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        Uploads stay private until an editor approves them for public release. Location data and other hidden metadata are removed
                        automatically.
                    </p>
                    <div className="lg:col-span-2">
                        <Button
                            type="submit"
                            disabled={uploading || pendingCount === 0 || photos.some((photo) => photo.status !== 'uploaded' && !photo.alt.trim())}
                            className="w-full sm:w-auto"
                        >
                            <ImagePlus className="size-4" aria-hidden="true" />
                            {uploading
                                ? `Uploading ${uploadProgress?.current ?? 1} of ${uploadProgress?.total ?? photos.length}…`
                                : pendingCount === 0
                                  ? 'Select photos to upload'
                                  : `Upload ${pendingCount} ${pendingCount === 1 ? 'photo' : 'photos'}`}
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

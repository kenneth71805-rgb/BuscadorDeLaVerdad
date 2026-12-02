import InputError from '@/components/input-error';
import MediaPicker, { PickerMedia } from '@/components/media-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { BookOpen, FileText, ImagePlus, ShieldCheck } from 'lucide-react';
import { FormEventHandler, useRef } from 'react';

export type IssueData = {
    id: number;
    title: string;
    issue_date: string;
    description: string | null;
    cover_media_id: number | null;
    is_public: boolean;
    has_edition: boolean;
};

type FormData = {
    title: string;
    issue_date: string;
    description: string;
    cover_media_id: number | null;
    cover: File | null;
    cover_alt: string;
    is_public: boolean;
    edition: File | null;
    _method: string;
};

export default function IssueForm({ issue, media }: { issue?: IssueData; media: PickerMedia[] }) {
    const { data, setData, post, processing, errors } = useForm<FormData>({
        title: issue?.title ?? '',
        issue_date: issue?.issue_date ?? '',
        description: issue?.description ?? '',
        cover_media_id: issue?.cover_media_id ?? null,
        cover: null,
        cover_alt: '',
        is_public: issue?.is_public ?? false,
        edition: null,
        _method: issue ? 'put' : 'post',
    });
    const coverInput = useRef<HTMLInputElement>(null);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        // Files need multipart; Laravel reads the _method field to treat this POST as a PUT.
        if (issue) post(route('newsroom.issues.update', issue.id), { forceFormData: true });
        else post(route('newsroom.issues.store'), { forceFormData: true });
    };

    return (
        <form onSubmit={submit} className="grid max-w-6xl gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.8fr)]">
            <div className="grid content-start gap-5">
                <section className="border-border/80 bg-card grid gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <BookOpen className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Issue details</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Identify the edition</h2>
                        </div>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="grid gap-2 sm:col-span-2">
                            <Label htmlFor="title">Issue title</Label>
                            <Input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} required maxLength={150} />
                            <InputError message={errors.title} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="issue_date">Publication date</Label>
                            <Input
                                id="issue_date"
                                type="date"
                                value={data.issue_date}
                                onChange={(e) => setData('issue_date', e.target.value)}
                                required
                            />
                            <InputError message={errors.issue_date} />
                        </div>
                        <div className="grid gap-2 sm:col-span-2">
                            <Label htmlFor="description">Description (optional)</Label>
                            <textarea
                                id="description"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                rows={3}
                                maxLength={2000}
                                className="border-input bg-background focus-visible:ring-ring w-full resize-y rounded-xl border px-3 py-2.5 text-sm leading-6 focus-visible:ring-2 focus-visible:outline-none"
                                placeholder="A short introduction to this edition"
                            />
                            <InputError message={errors.description} />
                        </div>
                    </div>
                </section>

                <fieldset className="border-border/80 bg-card grid gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <legend className="sr-only">Cover image</legend>
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <ImagePlus className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Optional</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Cover image</h2>
                            <p className="text-muted-foreground mt-1 text-sm">Choose a new upload or an existing approved media item.</p>
                        </div>
                    </div>
                    <div className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="cover">Upload a new cover (JPG, PNG, or WebP; up to 8 MB)</Label>
                            <input
                                ref={coverInput}
                                id="cover"
                                type="file"
                                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    setData('cover', file);
                                    if (file) setData('cover_media_id', null);
                                }}
                                className="border-input bg-background file:bg-primary file:text-primary-foreground block w-full rounded-xl border border-dashed p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:px-3 file:py-2 file:text-xs file:font-semibold"
                            />
                            <InputError message={errors.cover} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="cover_alt">Image description</Label>
                            <Input
                                id="cover_alt"
                                value={data.cover_alt}
                                onChange={(e) => setData('cover_alt', e.target.value)}
                                maxLength={300}
                                required={!!data.cover}
                                placeholder="Describe the cover for screen-reader users"
                            />
                            <p className="text-muted-foreground text-xs">Required when uploading a new cover.</p>
                            <InputError message={errors.cover_alt} />
                        </div>
                    </div>
                    <div className="border-border border-t pt-4">
                        <p className="mb-3 text-sm font-semibold">Or choose from the media library</p>
                        {media.length > 0 ? (
                            <MediaPicker
                                single
                                media={media}
                                selected={data.cover_media_id ? [data.cover_media_id] : []}
                                onChange={(ids) => {
                                    setData('cover_media_id', ids[0] ?? null);
                                    setData('cover', null);
                                    if (coverInput.current) coverInput.current.value = '';
                                }}
                            />
                        ) : (
                            <p className="text-muted-foreground text-sm">No images are currently available in the media library.</p>
                        )}
                        <InputError message={errors.cover_media_id} />
                    </div>
                </fieldset>
            </div>

            <aside className="grid content-start gap-5">
                <section className="border-border/80 bg-card grid gap-4 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <FileText className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Edition file</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Upload the issue</h2>
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="edition">PDF or image edition {issue?.has_edition ? '(leave empty to keep current)' : '(required)'}</Label>
                        <input
                            id="edition"
                            type="file"
                            accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp"
                            onChange={(e) => setData('edition', e.target.files?.[0] ?? null)}
                            required={!issue}
                            className="border-input bg-background file:bg-primary file:text-primary-foreground block w-full rounded-xl border border-dashed p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:px-3 file:py-2 file:text-xs file:font-semibold"
                        />
                        <p className="text-muted-foreground text-xs leading-relaxed">
                            PDF up to 40 MB; images up to 8 MB. Scripts and embedded files are refused.
                        </p>
                        <InputError message={errors.edition} />
                    </div>
                </section>

                <section className="border-border/80 bg-card grid gap-4 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="flex items-start gap-3">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <ShieldCheck className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Visibility</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Publication status</h2>
                        </div>
                    </div>
                    <label className="border-border hover:bg-accent/40 flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors">
                        <input
                            type="checkbox"
                            checked={data.is_public}
                            onChange={(e) => setData('is_public', e.target.checked)}
                            className="accent-primary mt-0.5 size-4 shrink-0"
                        />
                        <span>
                            <span className="font-semibold">Public issue</span>
                            <span className="text-muted-foreground mt-1 block text-xs leading-relaxed">
                                Visitors can view and download this edition.
                            </span>
                        </span>
                    </label>
                </section>
                <div className="border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                    <Button type="submit" disabled={processing} className="w-full">
                        Save issue
                    </Button>
                </div>
            </aside>
        </form>
    );
}

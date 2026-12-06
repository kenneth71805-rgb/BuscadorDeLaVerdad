import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, useForm } from '@inertiajs/react';
import { BookOpen, ImagePlus } from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';

export type ArticleDraft = {
    id: number;
    title: string;
    subtitle: string | null;
    body: string;
    category_id: number;
    status?: string;
};

type FormData = {
    title: string;
    subtitle: string;
    body: string;
    category_id: number | '';
    lead_photo: File | null;
    lead_photo_alt: string;
    lead_photo_credit: string;
    lead_photo_credit_type: 'photo_source' | 'graphics_by' | 'illustration_by' | 'other';
    lead_photo_credit_custom_label: string;
    remove_lead_photo: boolean;
};

const leadPhotoCreditTypes = [
    { value: 'photo_source', label: 'Photo Source' },
    { value: 'graphics_by', label: 'Graphics by' },
    { value: 'illustration_by', label: 'Illustration by' },
    { value: 'other', label: 'Other' },
] as const;

export default function ArticleForm({
    article,
    categories,
    leadPhoto = null,
    hasLeadPhoto = false,
}: {
    article?: ArticleDraft;
    categories: { id: number; name: string }[];
    leadPhoto?: { url: string; alt: string; credit_attribution: string | null } | null;
    hasLeadPhoto?: boolean;
}) {
    const { data, setData, post, put, processing, errors } = useForm<FormData>({
        title: article?.title ?? '',
        subtitle: article?.subtitle ?? '',
        body: article?.body ?? '',
        category_id: article?.category_id ?? (categories.length === 1 ? categories[0].id : ''),
        lead_photo: null,
        lead_photo_alt: '',
        lead_photo_credit: '',
        lead_photo_credit_type: 'photo_source',
        lead_photo_credit_custom_label: '',
        remove_lead_photo: false,
    });
    const [uploadedPhotoPreview, setUploadedPhotoPreview] = useState<string | null>(null);
    const isEditing = Boolean(article);

    useEffect(() => {
        if (!data.lead_photo) {
            setUploadedPhotoPreview(null);
            return;
        }

        const previewUrl = URL.createObjectURL(data.lead_photo);
        setUploadedPhotoPreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [data.lead_photo]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (article) {
            put(route('articles.update', article.id));
        } else {
            post(route('articles.store'));
        }
    };

    if (categories.length === 0) {
        return <p className="text-sm">You have no section to write in yet. Please ask an Admin to assign one.</p>;
    }

    return (
        <form onSubmit={submit} className="mx-auto grid w-full max-w-7xl gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(19rem,0.75fr)] lg:items-start">
            <section className="border-border/70 bg-card relative grid content-start overflow-hidden rounded-[1.75rem] border shadow-sm">
                <div className="from-primary via-primary/45 h-1 w-full bg-gradient-to-r to-transparent" />
                <div className="border-border/70 bg-muted/25 flex items-start justify-between gap-4 border-b p-5 sm:p-7">
                    <div className="flex items-start gap-3">
                        <span className="bg-primary text-primary-foreground font-display flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold">
                            01
                        </span>
                        <div>
                            <p className="text-primary text-[11px] font-semibold tracking-[0.17em] uppercase">
                                {isEditing ? 'Manuscript · Copy edit' : 'Manuscript · First draft'}
                            </p>
                            <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight">
                                {isEditing ? 'Story copy' : 'Start the story'}
                            </h2>
                            <p className="text-muted-foreground mt-1 text-sm">
                                {isEditing ? 'Shape the headline, deck and article text.' : 'Lead with the headline, then build your story.'}
                            </p>
                        </div>
                    </div>
                    <BookOpen className="text-primary/50 mt-1 hidden size-5 sm:block" aria-hidden="true" />
                </div>

                <div className="grid gap-7 p-5 sm:p-7">
                    <div className="grid gap-2.5">
                        <div className="flex items-center justify-between gap-3">
                            <Label htmlFor="title" className="text-muted-foreground text-xs font-semibold tracking-[0.12em] uppercase">
                                Headline
                            </Label>
                            <span className="text-muted-foreground text-xs tabular-nums">{data.title.length}/200</span>
                        </div>
                        <Input
                            id="title"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            maxLength={200}
                            required
                            placeholder="Give the story a clear, compelling headline"
                            className="text-foreground border-border font-display placeholder:text-muted-foreground/50 h-auto rounded-none border-0 border-b bg-transparent px-0 py-3 text-2xl leading-tight font-semibold tracking-tight shadow-none placeholder:font-normal focus-visible:ring-0 sm:text-3xl"
                        />
                        <InputError message={errors.title} />
                    </div>
                    <div className="grid gap-2.5">
                        <div className="flex items-center justify-between gap-3">
                            <Label htmlFor="subtitle" className="text-muted-foreground text-xs font-semibold tracking-[0.12em] uppercase">
                                Deck <span className="font-normal tracking-normal normal-case">(optional)</span>
                            </Label>
                            <span className="text-muted-foreground text-xs tabular-nums">{data.subtitle.length}/300</span>
                        </div>
                        <textarea
                            id="subtitle"
                            value={data.subtitle}
                            onChange={(e) => setData('subtitle', e.target.value)}
                            maxLength={300}
                            rows={2}
                            placeholder="A short line that adds context to the headline"
                            className="text-foreground border-input bg-background/60 focus-visible:ring-ring w-full resize-y rounded-xl border px-3.5 py-3 font-serif text-lg leading-relaxed focus-visible:ring-2 focus-visible:outline-none"
                        />
                        <InputError message={errors.subtitle} />
                    </div>
                    <div className="grid gap-3">
                        <div className="flex flex-wrap items-end justify-between gap-2">
                            <div>
                                <Label htmlFor="body" className="text-muted-foreground text-xs font-semibold tracking-[0.12em] uppercase">
                                    Story body
                                </Label>
                                <p className="text-muted-foreground mt-1 text-xs">Start a new paragraph with a blank line.</p>
                            </div>
                            <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs tabular-nums">
                                {data.body.length.toLocaleString()} characters
                            </span>
                        </div>
                        <textarea
                            id="body"
                            value={data.body}
                            onChange={(e) => setData('body', e.target.value)}
                            rows={20}
                            required
                            className="text-foreground border-border/80 bg-background/45 focus-visible:ring-ring min-h-[32rem] w-full resize-y rounded-2xl border px-5 py-5 font-serif text-lg leading-8 shadow-inner shadow-black/[0.02] focus-visible:ring-2 focus-visible:outline-none"
                        />
                        <InputError message={errors.body} />
                    </div>
                </div>
            </section>

            <aside className="grid content-start gap-4 lg:sticky lg:top-5 lg:self-start">
                <section className="border-border/70 bg-card overflow-hidden rounded-[1.5rem] border shadow-sm">
                    <div className="border-border/70 bg-muted/25 flex items-start gap-3 border-b p-5">
                        <span className="bg-primary/10 text-primary font-display flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold">
                            02
                        </span>
                        <div>
                            <p className="text-primary text-[11px] font-semibold tracking-[0.16em] uppercase">Placement</p>
                            <h2 className="font-display mt-1 text-lg font-semibold">Story section</h2>
                        </div>
                    </div>
                    <div className="grid gap-2 p-5">
                        <Label htmlFor="category_id">Choose the best fit</Label>
                        <select
                            id="category_id"
                            value={data.category_id}
                            onChange={(e) => setData('category_id', e.target.value === '' ? '' : Number(e.target.value))}
                            className="text-foreground border-input bg-background focus-visible:ring-ring h-11 w-full rounded-xl border px-3.5 text-sm focus-visible:ring-2 focus-visible:outline-none"
                            required
                        >
                            <option value="">Choose a section</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.category_id} />
                    </div>
                </section>

                <fieldset className="border-border/70 bg-card grid gap-4 rounded-[1.5rem] border p-5 shadow-sm">
                    <legend className="sr-only">Lead photo</legend>
                    <div className="border-border/70 flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                            <ImagePlus className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-[11px] font-semibold tracking-[0.16em] uppercase">03 · Visual</p>
                            <h2 className="font-display mt-1 text-lg font-semibold">Lead photo</h2>
                        </div>
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        Upload a photo directly from your device. New uploads are added to the{' '}
                        <Link href="/media" className="text-primary font-medium underline underline-offset-4">
                            Media library
                        </Link>{' '}
                        and stay private until an editor approves them.
                    </p>
                    <div className="grid gap-2">
                        <Label htmlFor="lead_photo">Choose image</Label>
                        <Input
                            id="lead_photo"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            aria-describedby="lead-photo-help"
                            onChange={(event) => {
                                const file = event.target.files?.[0] ?? null;
                                setData('lead_photo', file);
                                if (file) {
                                    setData('remove_lead_photo', false);
                                } else {
                                    setData('lead_photo_alt', '');
                                    setData('lead_photo_credit', '');
                                    setData('lead_photo_credit_type', 'photo_source');
                                    setData('lead_photo_credit_custom_label', '');
                                }
                            }}
                            className="text-foreground file:bg-primary file:text-primary-foreground h-auto cursor-pointer border-dashed py-3 file:mr-3 file:rounded-lg file:px-3 file:py-2 file:text-xs file:font-semibold"
                        />
                        <p id="lead-photo-help" className="text-muted-foreground text-xs">
                            JPEG, PNG, or WebP · maximum 8 MB
                        </p>
                        <InputError message={errors.lead_photo} />
                    </div>
                    {(uploadedPhotoPreview || leadPhoto) && !data.remove_lead_photo && (
                        <div className="border-border/70 bg-background grid gap-3 rounded-2xl border p-3">
                            <img
                                src={uploadedPhotoPreview ?? leadPhoto?.url}
                                alt={data.lead_photo ? 'Preview of selected lead photo' : (leadPhoto?.alt ?? '')}
                                className="aspect-[4/3] w-full rounded-lg object-cover"
                            />
                            <div className="grid gap-2">
                                {data.lead_photo ? (
                                    <>
                                        <Label htmlFor="lead_photo_alt">Photo description for accessibility</Label>
                                        <Input
                                            id="lead_photo_alt"
                                            value={data.lead_photo_alt}
                                            onChange={(event) => setData('lead_photo_alt', event.target.value)}
                                            maxLength={300}
                                            required
                                            placeholder="Describe what is shown in the photo"
                                        />
                                        <InputError message={errors.lead_photo_alt} />
                                        <Label htmlFor="lead_photo_credit_type">Credit type</Label>
                                        <select
                                            id="lead_photo_credit_type"
                                            value={data.lead_photo_credit_type}
                                            onChange={(event) => {
                                                const type =
                                                    leadPhotoCreditTypes.find((option) => option.value === event.target.value)?.value ??
                                                    'photo_source';
                                                setData('lead_photo_credit_type', type);
                                            }}
                                            className="text-foreground border-input bg-background h-11 rounded-xl border px-3.5 text-sm"
                                        >
                                            {leadPhotoCreditTypes.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={errors.lead_photo_credit_type} />
                                        {data.lead_photo_credit_type === 'other' && (
                                            <>
                                                <Label htmlFor="lead_photo_credit_custom_label">Custom credit label</Label>
                                                <Input
                                                    id="lead_photo_credit_custom_label"
                                                    value={data.lead_photo_credit_custom_label}
                                                    onChange={(event) => setData('lead_photo_credit_custom_label', event.target.value)}
                                                    maxLength={75}
                                                    required
                                                    placeholder="e.g. Courtesy of"
                                                />
                                                <InputError message={errors.lead_photo_credit_custom_label} />
                                            </>
                                        )}
                                        <Label htmlFor="lead_photo_credit">Person or source to credit</Label>
                                        <Input
                                            id="lead_photo_credit"
                                            value={data.lead_photo_credit}
                                            onChange={(event) => setData('lead_photo_credit', event.target.value)}
                                            maxLength={150}
                                            placeholder="Name, organization, or source"
                                        />
                                        <InputError message={errors.lead_photo_credit} />
                                    </>
                                ) : (
                                    <p className="text-muted-foreground text-sm">
                                        {hasLeadPhoto ? 'Current lead photo' : ''}
                                        {leadPhoto?.alt ? ` — ${leadPhoto.alt}` : ''}
                                    </p>
                                )}
                                {!data.lead_photo && leadPhoto?.credit_attribution && (
                                    <p className="text-muted-foreground text-sm">{leadPhoto.credit_attribution}</p>
                                )}
                            </div>
                        </div>
                    )}
                    {hasLeadPhoto && (
                        <label className="border-border flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm">
                            <input
                                type="checkbox"
                                checked={data.remove_lead_photo}
                                onChange={(event) => setData('remove_lead_photo', event.target.checked)}
                                className="accent-primary size-4"
                            />
                            Remove the current lead photo
                        </label>
                    )}
                    {!leadPhoto && hasLeadPhoto && !uploadedPhotoPreview && (
                        <p className="text-muted-foreground text-xs">
                            The current photo cannot be previewed with your access. You can still replace or remove it.
                        </p>
                    )}
                </fieldset>

                <div className="border-primary/15 from-primary/5 bg-card grid gap-4 rounded-[1.5rem] border bg-gradient-to-br to-transparent p-5 shadow-sm">
                    <div>
                        <p className="text-primary text-[11px] font-semibold tracking-[0.16em] uppercase">Final step</p>
                        <h2 className="font-display mt-1 text-lg font-semibold">{isEditing ? 'Ready to save?' : 'Save your draft'}</h2>
                        <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                            {isEditing
                                ? 'Your workflow status stays the same when you save these edits.'
                                : 'Your story is saved as a draft. You can return to it anytime.'}
                        </p>
                    </div>
                    <div className={`grid gap-2 ${article ? 'grid-cols-[auto_minmax(0,1fr)]' : ''}`}>
                        {article && (
                            <Button asChild type="button" variant="outline">
                                <Link href={`/articles/${article.id}`}>Cancel</Link>
                            </Button>
                        )}
                        <Button type="submit" disabled={processing} size="lg" className="w-full">
                            {processing ? 'Saving…' : article ? 'Save changes' : 'Save draft'}
                        </Button>
                    </div>
                </div>
            </aside>
        </form>
    );
}

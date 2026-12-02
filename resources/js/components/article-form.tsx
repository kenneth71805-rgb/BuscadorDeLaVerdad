import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, useForm } from '@inertiajs/react';
import { BookOpen, ImagePlus } from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';

export type ArticleDraft = { id: number; title: string; subtitle: string | null; body: string; category_id: number };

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
        <form onSubmit={submit} className="grid max-w-6xl gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.8fr)]">
            <section className="border-border/80 bg-card grid content-start gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                <div className="border-border flex items-start gap-3 border-b pb-4">
                    <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                        <BookOpen className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Story draft</p>
                        <h2 className="font-display mt-1 text-xl font-semibold">Write your article</h2>
                        <p className="text-muted-foreground mt-1 text-sm">Start with the headline, then add the full story.</p>
                    </div>
                </div>

                <div className="grid gap-5">
                    <div className="grid gap-2">
                        <Label htmlFor="title">Headline</Label>
                        <Input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} maxLength={200} required />
                        <InputError message={errors.title} />
                    </div>
                    <div className="grid gap-2">
                        <div className="flex items-center justify-between gap-3">
                            <Label htmlFor="subtitle">Subtitle</Label>
                            <span className="text-muted-foreground text-xs">Optional</span>
                        </div>
                        <Input id="subtitle" value={data.subtitle} onChange={(e) => setData('subtitle', e.target.value)} maxLength={300} />
                        <InputError message={errors.subtitle} />
                    </div>
                    <div className="grid gap-2">
                        <div className="flex items-center justify-between gap-3">
                            <Label htmlFor="body">Article</Label>
                            <span className="text-muted-foreground text-xs">{data.body.length} characters</span>
                        </div>
                        <textarea
                            id="body"
                            value={data.body}
                            onChange={(e) => setData('body', e.target.value)}
                            rows={20}
                            required
                            className="border-input bg-background focus-visible:ring-ring min-h-[26rem] w-full resize-y rounded-xl border p-4 font-serif text-base leading-relaxed focus-visible:ring-2 focus-visible:outline-none"
                        />
                        <p className="text-muted-foreground text-xs">
                            Separate paragraphs with a blank line. Images and rich formatting are coming in a later stage.
                        </p>
                        <InputError message={errors.body} />
                    </div>
                </div>
            </section>

            <aside className="grid content-start gap-5">
                <section className="border-border/80 bg-card grid gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <BookOpen className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Story organization</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Choose a section</h2>
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="category_id">Section</Label>
                        <select
                            id="category_id"
                            value={data.category_id}
                            onChange={(e) => setData('category_id', e.target.value === '' ? '' : Number(e.target.value))}
                            className="border-input bg-background h-11 rounded-xl border px-3.5 text-sm"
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

                <fieldset className="border-border/80 bg-card grid gap-4 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <legend className="sr-only">Lead photo</legend>
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <ImagePlus className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Optional</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Lead photo</h2>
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
                            className="file:bg-primary file:text-primary-foreground h-auto cursor-pointer border-dashed py-3 file:mr-3 file:rounded-lg file:px-3 file:py-2 file:text-xs file:font-semibold"
                        />
                        <p id="lead-photo-help" className="text-muted-foreground text-xs">
                            JPEG, PNG, or WebP · maximum 8 MB
                        </p>
                        <InputError message={errors.lead_photo} />
                    </div>
                    {(uploadedPhotoPreview || leadPhoto) && !data.remove_lead_photo && (
                        <div className="border-border bg-background grid gap-3 rounded-xl border p-3">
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
                                            className="border-input bg-background h-11 rounded-xl border px-3.5 text-sm"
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

                <div className="border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                    <Button type="submit" disabled={processing} className="w-full">
                        {article ? 'Save changes' : 'Save draft'}
                    </Button>
                    <p className="text-muted-foreground mt-3 text-center text-xs">You can continue editing your draft later.</p>
                </div>
            </aside>
        </form>
    );
}

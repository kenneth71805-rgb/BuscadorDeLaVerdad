import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, useForm } from '@inertiajs/react';
import { FormEventHandler, useEffect, useState } from 'react';

export type ArticleDraft = { id: number; title: string; subtitle: string | null; body: string; category_id: number };

type FormData = {
    title: string;
    subtitle: string;
    body: string;
    category_id: number | '';
    lead_photo: File | null;
    lead_photo_alt: string;
    remove_lead_photo: boolean;
};

export default function ArticleForm({
    article,
    categories,
    leadPhoto = null,
    hasLeadPhoto = false,
}: {
    article?: ArticleDraft;
    categories: { id: number; name: string }[];
    leadPhoto?: { url: string; alt: string } | null;
    hasLeadPhoto?: boolean;
}) {
    const { data, setData, post, put, processing, errors } = useForm<FormData>({
        title: article?.title ?? '',
        subtitle: article?.subtitle ?? '',
        body: article?.body ?? '',
        category_id: article?.category_id ?? (categories.length === 1 ? categories[0].id : ''),
        lead_photo: null,
        lead_photo_alt: '',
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
        <form onSubmit={submit} className="flex max-w-3xl flex-col gap-5">
            <div className="grid gap-2">
                <Label htmlFor="category_id">Section</Label>
                <select
                    id="category_id"
                    value={data.category_id}
                    onChange={(e) => setData('category_id', e.target.value === '' ? '' : Number(e.target.value))}
                    className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                    required
                >
                    <option value="">Choose a section…</option>
                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </select>
                <InputError message={errors.category_id} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="title">Headline</Label>
                <Input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} maxLength={200} required />
                <InputError message={errors.title} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="subtitle">Subtitle (optional)</Label>
                <Input id="subtitle" value={data.subtitle} onChange={(e) => setData('subtitle', e.target.value)} maxLength={300} />
                <InputError message={errors.subtitle} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="body">Article</Label>
                <textarea
                    id="body"
                    value={data.body}
                    onChange={(e) => setData('body', e.target.value)}
                    rows={18}
                    required
                    className="border-input bg-background rounded-md border p-3 font-serif text-base leading-relaxed"
                />
                <p className="text-muted-foreground text-xs">
                    Separate paragraphs with a blank line. Images and rich formatting are coming in a later stage.
                </p>
                <InputError message={errors.body} />
            </div>

            <fieldset className="grid gap-3">
                <legend className="mb-1 px-1 text-sm font-semibold">
                    Lead photo <span className="text-muted-foreground font-normal">(optional)</span>
                </legend>
                <p className="text-muted-foreground text-sm">
                    Upload a photo directly from your device. New uploads are added to the{' '}
                    <Link href="/media" className="text-primary font-medium underline">
                        Media library
                    </Link>{' '}
                    and remain private until an editor approves them.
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
                            }
                        }}
                    />
                    <p id="lead-photo-help" className="text-muted-foreground text-xs">
                        JPEG, PNG, or WebP. Maximum file size: 8 MB.
                    </p>
                    <InputError message={errors.lead_photo} />
                </div>
                {(uploadedPhotoPreview || leadPhoto) && !data.remove_lead_photo && (
                    <div className="bg-background flex flex-wrap items-start gap-4 rounded-xl border p-3">
                        <img
                            src={uploadedPhotoPreview ?? leadPhoto?.url}
                            alt={data.lead_photo ? 'Preview of selected lead photo' : (leadPhoto?.alt ?? '')}
                            className="aspect-[4/3] w-40 rounded-lg object-cover"
                        />
                        <div className="grid min-w-56 flex-1 gap-2">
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
                                </>
                            ) : (
                                <p className="text-muted-foreground text-sm">
                                    {hasLeadPhoto ? 'Current lead photo' : ''}
                                    {leadPhoto?.alt ? ` — ${leadPhoto.alt}` : ''}
                                </p>
                            )}
                        </div>
                    </div>
                )}
                {hasLeadPhoto && (
                    <label className="text-muted-foreground flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={data.remove_lead_photo}
                            onChange={(event) => setData('remove_lead_photo', event.target.checked)}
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

            <div>
                <Button type="submit" disabled={processing}>
                    {article ? 'Save changes' : 'Save draft'}
                </Button>
            </div>
        </form>
    );
}

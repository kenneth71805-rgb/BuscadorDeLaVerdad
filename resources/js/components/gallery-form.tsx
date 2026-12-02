import InputError from '@/components/input-error';
import MediaPicker, { PickerMedia } from '@/components/media-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { Images, Layers } from 'lucide-react';
import { FormEventHandler } from 'react';

export type GalleryData = { id: number; title: string; slug: string; description: string | null; status: string; items: number[] };

type FormData = { title: string; description: string; status: string; items: number[] };

export default function GalleryForm({ gallery, media }: { gallery?: GalleryData; media: PickerMedia[] }) {
    const { data, setData, post, put, processing, errors } = useForm<FormData>({
        title: gallery?.title ?? '',
        description: gallery?.description ?? '',
        status: gallery?.status ?? 'draft',
        items: gallery?.items ?? [],
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (gallery) put(route('newsroom.galleries.update', gallery.id));
        else post(route('newsroom.galleries.store'));
    };

    return (
        <form onSubmit={submit} className="grid max-w-6xl gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.8fr)]">
            <div className="grid content-start gap-5">
                <section className="border-border/80 bg-card grid gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <Images className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Gallery details</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Set up the collection</h2>
                            <p className="text-muted-foreground mt-1 text-sm">Give the photos a title and a little context.</p>
                        </div>
                    </div>
                    <div className="grid gap-5">
                        <div className="grid gap-2">
                            <Label htmlFor="title">Gallery title</Label>
                            <Input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} required maxLength={150} />
                            {gallery && <p className="text-muted-foreground text-xs">Web address: /galleries/{gallery.slug} (fixed)</p>}
                            <InputError message={errors.title} />
                        </div>
                        <div className="grid gap-2">
                            <div className="flex items-center justify-between gap-3">
                                <Label htmlFor="description">Description</Label>
                                <span className="text-muted-foreground text-xs">Optional</span>
                            </div>
                            <textarea
                                id="description"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                rows={4}
                                maxLength={1000}
                                className="border-input bg-background focus-visible:ring-ring w-full resize-y rounded-xl border px-3 py-2.5 text-sm leading-6 focus-visible:ring-2 focus-visible:outline-none"
                            />
                            <InputError message={errors.description} />
                        </div>
                    </div>
                </section>

                <fieldset className="border-border/80 bg-card grid gap-4 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <legend className="sr-only">Select photos</legend>
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <Layers className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Collection</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Choose and arrange photos</h2>
                            <p className="text-muted-foreground mt-1 text-sm">Select photos, then adjust their order below.</p>
                        </div>
                    </div>
                    <p className="text-muted-foreground text-sm">
                        <span className="text-foreground font-semibold">{data.items.length}</span>{' '}
                        {data.items.length === 1 ? 'photo selected' : 'photos selected'}
                    </p>
                    <MediaPicker media={media} selected={data.items} onChange={(ids) => setData('items', ids)} />
                    <InputError message={errors.items} />
                </fieldset>
            </div>

            <aside className="grid content-start gap-5">
                <section className="border-border/80 bg-card grid gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <Layers className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Publishing</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Visibility</h2>
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="status">Gallery status</Label>
                        <select
                            id="status"
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            className="border-input bg-background h-11 rounded-xl border px-3.5 text-sm"
                        >
                            <option value="draft">Draft · private</option>
                            <option value="published">Published</option>
                        </select>
                        <InputError message={errors.status} />
                    </div>
                    <p className="text-muted-foreground bg-muted/60 rounded-xl p-3 text-xs leading-relaxed">
                        Draft galleries are only visible to the newsroom. Publish when the collection is ready for readers.
                    </p>
                </section>
                <div className="border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                    <Button type="submit" disabled={processing} className="w-full">
                        Save gallery
                    </Button>
                </div>
            </aside>
        </form>
    );
}

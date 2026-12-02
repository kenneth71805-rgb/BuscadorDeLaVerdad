import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { Folder, ListOrdered } from 'lucide-react';
import { FormEventHandler } from 'react';

export type CategoryData = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    sort_order: number;
    is_active: boolean;
    show_in_nav: boolean;
};

type FormData = { name: string; description: string; sort_order: number; is_active: boolean; show_in_nav: boolean };

export default function CategoryForm({ category }: { category?: CategoryData }) {
    const { data, setData, post, put, processing, errors } = useForm<FormData>({
        name: category?.name ?? '',
        description: category?.description ?? '',
        sort_order: category?.sort_order ?? 0,
        is_active: category?.is_active ?? true,
        show_in_nav: category?.show_in_nav ?? true,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (category) put(route('admin.categories.update', category.id));
        else post(route('admin.categories.store'));
    };

    return (
        <form onSubmit={submit} className="grid max-w-5xl gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.8fr)]">
            <section className="border-border/80 bg-card grid content-start gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                <div className="border-border flex items-start gap-3 border-b pb-4">
                    <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                        <Folder className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Section details</p>
                        <h2 className="font-display mt-1 text-xl font-semibold">Give the section a home</h2>
                        <p className="text-muted-foreground mt-1 text-sm">This name and description help readers find related stories.</p>
                    </div>
                </div>
                <div className="grid gap-5">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Section name</Label>
                        <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} required maxLength={100} />
                        {category && (
                            <p className="text-muted-foreground text-xs">Web address: /{category.slug} (fixed so existing links keep working)</p>
                        )}
                        <InputError message={errors.name} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <textarea
                            id="description"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            rows={5}
                            maxLength={500}
                            className="border-input bg-background focus-visible:ring-ring w-full resize-y rounded-xl border px-3 py-2.5 text-sm leading-6 focus-visible:ring-2 focus-visible:outline-none"
                        />
                        <p className="text-muted-foreground text-xs">Shown at the top of the public section page.</p>
                        <InputError message={errors.description} />
                    </div>
                </div>
            </section>

            <aside className="grid content-start gap-5">
                <section className="border-border/80 bg-card grid gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <ListOrdered className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Navigation</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Display settings</h2>
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="sort_order">Menu order</Label>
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
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            className="accent-primary mt-0.5 size-4 shrink-0"
                        />
                        <span>
                            <span className="font-semibold">Active section</span>
                            <span className="text-muted-foreground mt-1 block text-xs leading-relaxed">
                                Inactive sections and their stories are hidden from the public site.
                            </span>
                        </span>
                    </label>
                    <label className="border-border hover:bg-accent/40 flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors">
                        <input
                            type="checkbox"
                            checked={data.show_in_nav}
                            onChange={(e) => setData('show_in_nav', e.target.checked)}
                            className="accent-primary mt-0.5 size-4 shrink-0"
                        />
                        <span>
                            <span className="font-semibold">Show in public navigation</span>
                            <span className="text-muted-foreground mt-1 block text-xs leading-relaxed">Include this section in the site menu.</span>
                        </span>
                    </label>
                </section>

                <div className="border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                    <Button type="submit" disabled={processing} className="w-full">
                        {category ? 'Save changes' : 'Create section'}
                    </Button>
                </div>
            </aside>
        </form>
    );
}

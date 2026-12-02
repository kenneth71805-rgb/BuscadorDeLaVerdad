import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Check } from 'lucide-react';

export type PickerMedia = { id: number; url: string; alt: string; is_public: boolean };

type Props = {
    media: PickerMedia[];
    selected: number[];
    onChange: (ids: number[]) => void;
    single?: boolean;
};

/** Choose one or more photos from the library. For several, the order chosen is the display order. */
export default function MediaPicker({ media, selected, onChange, single }: Props) {
    const byId = new Map(media.map((m) => [m.id, m]));

    const toggle = (id: number) => {
        if (single) return onChange(selected[0] === id ? [] : [id]);
        onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
    };

    const move = (i: number, delta: number) => {
        const next = [...selected];
        const j = i + delta;
        if (j < 0 || j >= next.length) return;
        [next[i], next[j]] = [next[j], next[i]];
        onChange(next);
    };

    if (media.length === 0) {
        return (
            <div className="border-border bg-muted/40 rounded-2xl border border-dashed px-5 py-8 text-center">
                <p className="font-semibold">No photos available yet</p>
                <p className="text-muted-foreground mt-1 text-sm">
                    Upload images to the{' '}
                    <Link className="text-primary font-medium underline underline-offset-4" href="/media">
                        media library
                    </Link>{' '}
                    first.
                </p>
            </div>
        );
    }

    return (
        <div className="grid gap-3">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {media.map((m) => {
                    const on = selected.includes(m.id);
                    return (
                        <li key={m.id}>
                            <button
                                type="button"
                                onClick={() => toggle(m.id)}
                                aria-pressed={on}
                                className={`group w-full overflow-hidden rounded-xl border p-2 text-left transition-[border-color,background-color,box-shadow] ${
                                    on
                                        ? 'border-primary bg-primary/5 ring-primary/40 ring-2'
                                        : 'border-border bg-card hover:border-primary/40 hover:bg-accent/40'
                                }`}
                            >
                                <span className="bg-muted relative mb-2 block overflow-hidden rounded-lg">
                                    <img
                                        src={m.url}
                                        alt={m.alt}
                                        className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                        loading="lazy"
                                    />
                                    {on && (
                                        <span className="bg-primary text-primary-foreground absolute top-2 right-2 flex size-6 items-center justify-center rounded-full text-xs font-bold shadow-sm">
                                            {single ? <Check className="size-3.5" aria-hidden="true" /> : selected.indexOf(m.id) + 1}
                                        </span>
                                    )}
                                </span>
                                <span className="block truncate text-xs font-medium">{m.alt || `Photo ${m.id}`}</span>
                                <span
                                    className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[0.62rem] font-semibold ${
                                        m.is_public
                                            ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200'
                                            : 'bg-muted text-muted-foreground'
                                    }`}
                                >
                                    {m.is_public ? 'Approved' : 'Private'}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>

            {!single && selected.length > 0 && (
                <section className="border-border bg-muted/40 rounded-xl border p-3">
                    <div className="mb-2 flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold">Display order</h3>
                        <span className="text-muted-foreground text-xs">{selected.length} selected</span>
                    </div>
                    <ol className="grid gap-2">
                        {selected.map((id, i) => (
                            <li key={id} className="border-border bg-card flex min-w-0 items-center gap-2 rounded-lg border p-2">
                                <span className="bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-md text-xs font-bold">
                                    {i + 1}
                                </span>
                                <span className="min-w-0 flex-1 truncate text-sm">{byId.get(id)?.alt ?? `Photo ${id}`}</span>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    className="size-8"
                                    aria-label={`Move ${byId.get(id)?.alt ?? `photo ${id}`} up`}
                                    onClick={() => move(i, -1)}
                                    disabled={i === 0}
                                >
                                    <ArrowUp className="size-4" aria-hidden="true" />
                                </Button>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    className="size-8"
                                    aria-label={`Move ${byId.get(id)?.alt ?? `photo ${id}`} down`}
                                    onClick={() => move(i, 1)}
                                    disabled={i === selected.length - 1}
                                >
                                    <ArrowDown className="size-4" aria-hidden="true" />
                                </Button>
                            </li>
                        ))}
                    </ol>
                </section>
            )}
            <p className="text-muted-foreground text-xs leading-relaxed">
                Private photos can be selected, but they will not appear on the public site until an editor approves them.
            </p>
        </div>
    );
}

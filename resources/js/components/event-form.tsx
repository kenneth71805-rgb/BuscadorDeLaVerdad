import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { CalendarDays, MapPin, Megaphone } from 'lucide-react';
import { FormEventHandler } from 'react';

export type EventData = {
    id: number;
    title: string;
    description: string | null;
    location: string | null;
    category_id: number | null;
    is_public: boolean;
    is_all_day: boolean;
    starts_at: string;
    ends_at: string | null;
};
type FormData = {
    title: string;
    description: string;
    starts_at: string;
    ends_at: string;
    location: string;
    category_id: number | '';
    is_public: boolean;
    is_all_day: boolean;
};

export default function EventForm({ event, categories }: { event?: EventData; categories: { id: number; name: string }[] }) {
    const { data, setData, post, put, processing, errors } = useForm<FormData>({
        title: event?.title ?? '',
        description: event?.description ?? '',
        starts_at: event?.starts_at ?? '',
        ends_at: event?.ends_at ?? '',
        location: event?.location ?? '',
        category_id: event?.category_id ?? '',
        is_public: event?.is_public ?? false,
        is_all_day: event?.is_all_day ?? false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (event) put(route('newsroom.events.update', event.id));
        else post(route('newsroom.events.store'));
    };

    const dt = 'border-input bg-background h-11 rounded-xl border px-3.5 text-sm';

    return (
        <form onSubmit={submit} className="grid max-w-6xl gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
            <div className="grid content-start gap-5">
                <section className="border-border/80 bg-card grid gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <CalendarDays className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Event details</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">What is happening?</h2>
                        </div>
                    </div>
                    <div className="grid gap-5">
                        <div className="grid gap-2">
                            <Label htmlFor="title">Event title</Label>
                            <Input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} required maxLength={150} />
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
                                rows={5}
                                maxLength={2000}
                                className="border-input bg-background focus-visible:ring-ring w-full resize-y rounded-xl border px-3 py-2.5 text-sm leading-6 focus-visible:ring-2 focus-visible:outline-none"
                            />
                            <InputError message={errors.description} />
                        </div>
                    </div>
                </section>

                <section className="border-border/80 bg-card grid gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <CalendarDays className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Schedule</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Set the date and time</h2>
                        </div>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="starts_at">Starts</Label>
                            <input
                                id="starts_at"
                                type={data.is_all_day ? 'date' : 'datetime-local'}
                                className={dt}
                                value={data.is_all_day ? data.starts_at.slice(0, 10) : data.starts_at}
                                onChange={(e) => setData('starts_at', e.target.value)}
                                required
                            />
                            <InputError message={errors.starts_at} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="ends_at">Ends (optional)</Label>
                            <input
                                id="ends_at"
                                type={data.is_all_day ? 'date' : 'datetime-local'}
                                className={dt}
                                value={data.is_all_day ? data.ends_at.slice(0, 10) : data.ends_at}
                                onChange={(e) => setData('ends_at', e.target.value)}
                            />
                            <InputError message={errors.ends_at} />
                        </div>
                    </div>
                    <label className="border-border hover:bg-accent/40 flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors">
                        <input
                            type="checkbox"
                            checked={data.is_all_day}
                            onChange={(e) => {
                                const allDay = e.target.checked;
                                setData('is_all_day', allDay);
                                setData(
                                    'starts_at',
                                    data.starts_at ? (allDay ? data.starts_at.slice(0, 10) : `${data.starts_at.slice(0, 10)}T00:00`) : '',
                                );
                                setData('ends_at', data.ends_at ? (allDay ? data.ends_at.slice(0, 10) : `${data.ends_at.slice(0, 10)}T00:00`) : '');
                            }}
                            className="accent-primary mt-0.5 size-4 shrink-0"
                        />
                        <span>
                            <span className="font-semibold">All-day event</span>
                            <span className="text-muted-foreground mt-1 block text-xs">Use calendar dates without specific times.</span>
                        </span>
                    </label>
                </section>
            </div>

            <aside className="grid content-start gap-5">
                <section className="border-border/80 bg-card grid gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <MapPin className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Location & section</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Where it belongs</h2>
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="location">Location</Label>
                        <Input id="location" value={data.location} onChange={(e) => setData('location', e.target.value)} maxLength={200} />
                        <InputError message={errors.location} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="category_id">Section (optional)</Label>
                        <select
                            id="category_id"
                            className={dt}
                            value={data.category_id}
                            onChange={(e) => setData('category_id', e.target.value === '' ? '' : Number(e.target.value))}
                        >
                            <option value="">None</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.category_id} />
                    </div>
                </section>

                <section className="border-border/80 bg-card grid gap-4 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="flex items-start gap-3">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <Megaphone className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Audience</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Who can see it?</h2>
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
                            <span className="font-semibold">Show on public calendar</span>
                            <span className="text-muted-foreground mt-1 block text-xs leading-relaxed">
                                Leave unchecked to keep this on the staff calendar only.
                            </span>
                        </span>
                    </label>
                </section>
                <div className="border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                    <Button type="submit" disabled={processing} className="w-full">
                        Save event
                    </Button>
                </div>
            </aside>
        </form>
    );
}

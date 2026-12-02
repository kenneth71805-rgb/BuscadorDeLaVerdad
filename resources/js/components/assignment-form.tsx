import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { CalendarClock, ClipboardList, Users } from 'lucide-react';
import { FormEventHandler } from 'react';

export type AssignmentData = {
    id: number;
    title: string;
    description: string | null;
    category_id: number;
    assigned_to: number;
    due_at: string;
    status: string;
};
type Props = {
    assignment?: AssignmentData;
    categories: { id: number; name: string }[];
    staff: { id: number; name: string; role: string }[];
    readOnly?: boolean;
};
type FormData = { title: string; description: string; category_id: number | ''; assigned_to: number | ''; due_at: string };

export default function AssignmentForm({ assignment, categories, staff, readOnly }: Props) {
    const { data, setData, post, put, processing, errors } = useForm<FormData>({
        title: assignment?.title ?? '',
        description: assignment?.description ?? '',
        category_id: assignment?.category_id ?? (categories.length === 1 ? categories[0].id : ''),
        assigned_to: assignment?.assigned_to ?? '',
        due_at: assignment?.due_at ?? '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (assignment) put(route('assignments.update', assignment.id));
        else post(route('assignments.store'));
    };

    const select = 'border-input bg-background h-11 rounded-xl border px-3.5 text-sm';

    return (
        <form onSubmit={submit} className="grid max-w-6xl gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
            <fieldset disabled={readOnly} className="border-border/80 bg-card grid content-start gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                <div className="border-border flex items-start gap-3 border-b pb-4">
                    <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                        <ClipboardList className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Assignment brief</p>
                        <h2 className="font-display mt-1 text-xl font-semibold">What needs to move forward?</h2>
                        <p className="text-muted-foreground mt-1 text-sm">Give the assignee enough context to get started.</p>
                    </div>
                </div>
                <div className="grid gap-5">
                    <div className="grid gap-2">
                        <Label htmlFor="title">Assignment title</Label>
                        <Input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} required maxLength={150} />
                        <InputError message={errors.title} />
                    </div>
                    <div className="grid gap-2">
                        <div className="flex items-center justify-between gap-3">
                            <Label htmlFor="description">Details</Label>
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
            </fieldset>

            <div className="grid content-start gap-5">
                <section className="border-border/80 bg-card grid gap-5 rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="border-border flex items-start gap-3 border-b pb-4">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <Users className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Ownership & timing</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Plan the coverage</h2>
                        </div>
                    </div>
                    <fieldset disabled={readOnly} className="grid gap-5">
                        <div className="grid gap-2">
                            <Label htmlFor="category_id">Section</Label>
                            <select
                                id="category_id"
                                className={select}
                                value={data.category_id}
                                onChange={(e) => setData('category_id', e.target.value === '' ? '' : Number(e.target.value))}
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
                        <div className="grid gap-2">
                            <Label htmlFor="assigned_to">Assign to</Label>
                            <select
                                id="assigned_to"
                                className={select}
                                value={data.assigned_to}
                                onChange={(e) => setData('assigned_to', e.target.value === '' ? '' : Number(e.target.value))}
                                required
                            >
                                <option value="">Choose a teammate</option>
                                {staff.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name} ({s.role})
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.assigned_to} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="due_at">Deadline</Label>
                            <input
                                id="due_at"
                                type="datetime-local"
                                value={data.due_at}
                                onChange={(e) => setData('due_at', e.target.value)}
                                required
                                className={select}
                            />
                            <InputError message={errors.due_at} />
                        </div>
                    </fieldset>
                </section>

                {!readOnly && (
                    <div className="border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                        <Button type="submit" disabled={processing} className="w-full">
                            <CalendarClock className="size-4" aria-hidden="true" />
                            {assignment ? 'Save changes' : 'Create assignment'}
                        </Button>
                        <p className="text-muted-foreground mt-3 text-center text-xs">The assignee can update the assignment as work progresses.</p>
                    </div>
                )}
            </div>
        </form>
    );
}

import PublicLayout, { NavCategory } from '@/components/public-layout';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

type Profile = {
    id: number;
    name: string;
    position: string;
    section: string | null;
    bio: string | null;
    link_url: string | null;
    photo: { url: string; large_url: string; alt: string } | null;
};

type Props = {
    nav: NavCategory[];
    content: Record<string, string | null>;
    current: Profile[];
    former: Profile[];
};

function Block({ id, title, text, featured = false }: { id: string; title: string; text: string | null; featured?: boolean }) {
    if (!text) return null;
    return (
        <section
            id={id}
            className={
                featured
                    ? 'border-paper-edge scroll-mt-28 rounded-2xl border bg-white/70 p-6 shadow-sm sm:p-8'
                    : 'border-paper-edge scroll-mt-28 border-t pt-7 sm:pt-9'
            }
        >
            <h2 className="font-display text-forest text-2xl font-semibold sm:text-3xl">{title}</h2>
            <div className="text-ink-soft mt-4 max-w-[68ch] text-base leading-8 sm:text-lg">
                {text.split(/\n{2,}/).map((p, i) => (
                    <p key={i} className="mb-5 last:mb-0">
                        {p}
                    </p>
                ))}
            </div>
        </section>
    );
}

function People({ id, title, people }: { id: string; title: string; people: Profile[] }) {
    const [expandedProfileIds, setExpandedProfileIds] = useState<Set<number>>(() => new Set());
    const [selectedPhoto, setSelectedPhoto] = useState<{ name: string; url: string; large_url: string; alt: string } | null>(null);

    if (people.length === 0) return null;
    return (
        <section id={id} className="scroll-mt-28" aria-labelledby={`${id}-heading`}>
            <div className="border-paper-edge flex flex-col gap-2 border-b pb-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-brass-text text-xs font-semibold tracking-[0.16em] uppercase">The people behind the publication</p>
                    <h2 id={`${id}-heading`} className="font-display text-forest mt-2 text-2xl font-semibold sm:text-3xl">
                        {title}
                    </h2>
                    <p className="text-ink-soft mt-2 text-sm">Select a portrait or card to learn more about each member.</p>
                </div>
                <p className="text-ink-soft text-sm">
                    {people.length} {people.length === 1 ? 'member' : 'members'}
                </p>
            </div>
            <ul className="mt-5 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {people.map((p) => {
                    const isExpanded = expandedProfileIds.has(p.id);
                    const profileDetailsId = `${id}-profile-${p.id}-details`;
                    const toggleProfile = () =>
                        setExpandedProfileIds((expandedIds) => {
                            const nextExpandedIds = new Set(expandedIds);
                            if (nextExpandedIds.has(p.id)) {
                                nextExpandedIds.delete(p.id);
                            } else {
                                nextExpandedIds.add(p.id);
                            }
                            return nextExpandedIds;
                        });
                    const position =
                        p.section && p.position.trim().toLowerCase() === 'head'
                            ? `Head of ${p.section}`
                            : `${p.position}${
                                  p.section &&
                                  p.position.trim().toLowerCase() !== 'head' &&
                                  !p.position.toLowerCase().includes(p.section.toLowerCase())
                                      ? ` · ${p.section}`
                                      : ''
                              }`;

                    return (
                        <li
                            key={p.id}
                            className={`border-paper-edge overflow-hidden rounded-2xl border bg-white/70 shadow-[0_12px_35px_-30px_rgba(20,30,20,0.5)] transition-[box-shadow,background-color] ${
                                isExpanded ? 'bg-white shadow-md' : ''
                            }`}
                        >
                            <div className="flex flex-col items-center gap-4 p-4 text-center sm:flex-row sm:p-5 sm:text-left">
                                <button
                                    type="button"
                                    aria-label={`Open full-size portrait of ${p.name}`}
                                    onClick={() => p.photo && setSelectedPhoto({ name: p.name, ...p.photo })}
                                    className="focus-visible:ring-forest shrink-0 cursor-zoom-in rounded-full transition-transform duration-300 hover:scale-105 focus-visible:ring-2 focus-visible:outline-none motion-reduce:transition-none"
                                >
                                    {p.photo ? (
                                        <img
                                            src={p.photo.url}
                                            alt={p.photo.alt}
                                            loading="lazy"
                                            className={`pointer-events-none block rounded-full object-cover ring-2 ring-white transition-[width,height] duration-500 ease-in-out motion-reduce:transition-none ${
                                                isExpanded ? 'h-24 w-24 sm:h-28 sm:w-28' : 'h-16 w-16 sm:h-20 sm:w-20'
                                            }`}
                                        />
                                    ) : (
                                        <span
                                            aria-hidden="true"
                                            className={`bg-paper-edge text-forest font-display flex items-center justify-center rounded-full font-semibold transition-[width,height,font-size] duration-500 ease-in-out motion-reduce:transition-none ${
                                                isExpanded ? 'h-24 w-24 text-2xl sm:h-28 sm:w-28' : 'h-16 w-16 text-xl sm:h-20 sm:w-20'
                                            }`}
                                        >
                                            {p.name
                                                .split(/\s+/)
                                                .slice(0, 2)
                                                .map((part) => part[0])
                                                .join('')}
                                        </span>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    aria-expanded={isExpanded}
                                    aria-controls={profileDetailsId}
                                    aria-label={`${isExpanded ? 'Collapse' : 'Expand'} profile for ${p.name}`}
                                    onClick={toggleProfile}
                                    className="focus-visible:ring-forest w-full min-w-0 flex-1 cursor-pointer rounded-md text-center transition-colors hover:bg-white/80 focus-visible:ring-2 focus-visible:outline-none"
                                >
                                    <span className="font-display text-ink mx-auto block max-w-full text-lg leading-snug font-semibold break-words sm:text-xl">
                                        {p.name}
                                    </span>
                                    <span className="text-brass-text mt-1 block max-w-full text-xs leading-5 font-semibold tracking-wide break-words uppercase">
                                        {position}
                                    </span>
                                    <span className="text-forest mt-3 block text-xs font-semibold">
                                        {isExpanded ? 'Hide details' : 'View details'}
                                    </span>
                                </button>
                            </div>
                            <div
                                id={profileDetailsId}
                                aria-hidden={!isExpanded}
                                inert={!isExpanded}
                                className={`grid transition-[grid-template-rows,opacity] duration-500 ease-in-out motion-reduce:transition-none ${
                                    isExpanded ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0'
                                }`}
                            >
                                <div className="min-h-0 overflow-hidden">
                                    <div className="border-paper-edge border-t px-5 py-5 sm:px-7">
                                        <h3 className="font-display text-forest text-lg font-semibold">About {p.name}</h3>
                                        {p.bio ? (
                                            <p className="text-ink-soft mt-2 text-sm leading-7">{p.bio}</p>
                                        ) : (
                                            <p className="text-ink-soft mt-2 text-sm leading-7">Profile information has not been added yet.</p>
                                        )}
                                        {p.link_url && (
                                            <a
                                                href={p.link_url}
                                                className="text-forest decoration-forest/30 hover:decoration-forest mt-4 inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4"
                                                rel="noopener noreferrer nofollow"
                                                target="_blank"
                                            >
                                                View profile <span aria-hidden="true">↗</span>
                                                <span className="sr-only"> for {p.name} (opens in a new tab)</span>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <Dialog open={selectedPhoto !== null} onOpenChange={(open) => !open && setSelectedPhoto(null)}>
                <DialogContent className="w-fit max-w-[90vw] border-0 bg-black/90 p-3 text-white shadow-2xl sm:rounded-xl sm:p-4">
                    {selectedPhoto && (
                        <>
                            <DialogTitle className="sr-only">Photo of {selectedPhoto.name}</DialogTitle>
                            <DialogDescription className="sr-only">{selectedPhoto.alt}</DialogDescription>
                            <img
                                src={selectedPhoto.large_url}
                                alt={selectedPhoto.alt}
                                className="max-h-[85vh] max-w-full rounded-lg object-contain"
                            />
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </section>
    );
}

export default function About({ nav, content, current, former }: Props) {
    const empty =
        !content.about_history &&
        !content.about_mission &&
        !content.about_vision &&
        !content.about_principles &&
        current.length === 0 &&
        former.length === 0;
    const pageSections = [
        { id: 'our-story', label: 'Our story', available: Boolean(content.about_history) },
        { id: 'mission', label: 'Mission', available: Boolean(content.about_mission) },
        { id: 'vision', label: 'Vision', available: Boolean(content.about_vision) },
        { id: 'editorial-principles', label: 'Editorial principles', available: Boolean(content.about_principles) },
        { id: 'editorial-team', label: 'Editorial team', available: current.length > 0 },
        { id: 'former-members', label: 'Former members', available: former.length > 0 },
    ].filter((section) => section.available);

    return (
        <PublicLayout nav={nav}>
            <Head title="About" />
            <div className="space-y-12 sm:space-y-16">
                <section className="border-paper-edge relative isolate overflow-hidden rounded-3xl border bg-gradient-to-br from-white via-white to-[#f0eadc] px-6 py-8 shadow-[0_24px_70px_-48px_rgba(22,72,44,0.35)] sm:px-10 sm:py-12 lg:px-14">
                    <div aria-hidden="true" className="border-brass/20 absolute -top-24 -right-20 -z-10 h-64 w-64 rounded-full border-[32px]" />
                    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,0.65fr)] lg:gap-14">
                        <div className="max-w-2xl">
                            <p className="text-brass-text text-xs font-semibold tracking-[0.18em] uppercase">KLD student publication</p>
                            <h1 className="font-display text-forest mt-4 text-4xl leading-tight font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                                About Los Sueños
                            </h1>
                            <p className="text-ink-soft mt-5 max-w-xl text-base leading-7 sm:text-lg sm:leading-8">
                                Get to know the publication’s purpose, its editorial team, and the values behind its work.
                            </p>
                            {current.length > 0 && (
                                <a
                                    href="#editorial-team"
                                    className="bg-forest hover:bg-forest-deep focus-visible:ring-forest mt-7 inline-flex items-center rounded-full px-5 py-3 font-sans text-sm font-semibold text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
                                >
                                    Meet the editorial team{' '}
                                    <span aria-hidden="true" className="ml-2">
                                        ↓
                                    </span>
                                </a>
                            )}
                        </div>
                        <aside className="border-paper-edge rounded-2xl border bg-white/80 p-5 shadow-sm sm:p-6">
                            <p className="text-brass-text text-xs font-semibold tracking-[0.16em] uppercase">Our home</p>
                            <p className="font-display text-forest mt-3 text-2xl font-semibold">Kolehiyo ng Lungsod ng Dasmariñas</p>
                            <p className="text-ink-soft mt-3 text-sm leading-6">
                                Los Sueños is the student publication of KLD, committed to seeking truth and serving as a voice for students.
                            </p>
                            {current.length > 0 && (
                                <p className="border-paper-edge text-ink-soft mt-5 border-t pt-4 text-sm">
                                    <span className="text-forest font-semibold">{current.length}</span> current{' '}
                                    {current.length === 1 ? 'team member' : 'team members'}
                                </p>
                            )}
                        </aside>
                    </div>
                </section>

                {pageSections.length > 0 && (
                    <nav aria-label="On this page" className="border-paper-edge border-b pb-5">
                        <p className="text-ink-soft mb-3 text-xs font-semibold tracking-[0.14em] uppercase">On this page</p>
                        <ul className="flex flex-wrap gap-2">
                            {pageSections.map((section) => (
                                <li key={section.id}>
                                    <a
                                        href={`#${section.id}`}
                                        className="border-paper-edge text-forest hover:bg-paper-edge focus-visible:ring-forest inline-flex rounded-full border bg-white/70 px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
                                    >
                                        {section.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}

                {empty ? (
                    <p className="border-paper-edge text-ink-soft rounded-2xl border bg-white/70 px-6 py-8 text-center">
                        Information about the publication will appear here soon.
                    </p>
                ) : (
                    <>
                        <div className="grid gap-5 md:grid-cols-2">
                            <Block id="mission" title="Our mission" text={content.about_mission} featured />
                            <Block id="vision" title="Our vision" text={content.about_vision} featured />
                        </div>
                        <Block id="our-story" title="Our story" text={content.about_history} />
                        <Block id="editorial-principles" title="Editorial principles" text={content.about_principles} />
                        <People id="editorial-team" title="Editorial board and Section Heads" people={current} />
                        <People id="former-members" title="Former members" people={former} />
                    </>
                )}
            </div>
        </PublicLayout>
    );
}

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

function Statement({ id, index, title, text }: { id: string; index: string; title: string; text: string | null }) {
    if (!text) return null;

    return (
        <section id={id} className="border-paper-edge scroll-mt-28 border-t border-b py-10 sm:py-14">
            <div className="grid gap-5 md:grid-cols-[8rem_minmax(0,1fr)] lg:grid-cols-[12rem_minmax(0,1fr)]">
                <div className="flex items-start gap-4 md:block">
                    <span className="font-display text-brass-text text-5xl leading-none opacity-70">{index}</span>
                    <p className="text-ink-soft mt-1 text-xs font-semibold tracking-[0.16em] uppercase md:mt-5">{title}</p>
                </div>
                <div className="font-display text-forest max-w-3xl text-3xl leading-[1.25] font-semibold sm:text-4xl lg:text-[2.75rem]">
                    {text.split(/\n{2,}/).map((paragraph, i) => (
                        <p key={i} className="mb-5 last:mb-0">
                            {paragraph}
                        </p>
                    ))}
                </div>
            </div>
        </section>
    );
}

function EditorialSection({ id, title, text }: { id: string; title: string; text: string | null }) {
    if (!text) return null;

    return (
        <section id={id} className="border-paper-edge scroll-mt-28 border-t py-10 sm:py-14">
            <div className="grid gap-5 lg:grid-cols-[14rem_minmax(0,44rem)] lg:gap-12">
                <h2 className="font-display text-forest text-2xl font-semibold sm:text-3xl">{title}</h2>
                <div className="text-ink-soft max-w-[68ch] text-base leading-8 sm:text-lg">
                    {text.split(/\n{2,}/).map((paragraph, i) => (
                        <p key={i} className="mb-5 last:mb-0">
                            {paragraph}
                        </p>
                    ))}
                </div>
            </div>
        </section>
    );
}

function People({ id, title, people }: { id: string; title: string; people: Profile[] }) {
    const [expandedProfileIds, setExpandedProfileIds] = useState<Set<number>>(() => new Set());
    const [selectedPhoto, setSelectedPhoto] = useState<{ name: string; url: string; large_url: string; alt: string } | null>(null);

    if (people.length === 0) return null;

    const toggleProfile = (profileId: number) => {
        setExpandedProfileIds((expandedIds) => {
            const nextExpandedIds = new Set(expandedIds);
            if (nextExpandedIds.has(profileId)) nextExpandedIds.delete(profileId);
            else nextExpandedIds.add(profileId);
            return nextExpandedIds;
        });
    };

    return (
        <section id={id} className="border-paper-edge scroll-mt-28 border-t py-12 sm:py-16" aria-labelledby={`${id}-heading`}>
            <div className="border-paper-edge grid gap-5 border-b pb-7 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
                <div>
                    <p className="text-brass-text text-xs font-semibold tracking-[0.18em] uppercase">The people behind the publication</p>
                    <h2 id={`${id}-heading`} className="font-display text-forest mt-3 text-4xl leading-tight font-semibold sm:text-5xl">
                        {title}
                    </h2>
                    <p className="text-ink-soft mt-4 max-w-2xl text-base leading-7">
                        Meet the individuals responsible for shaping stories, guiding editorial direction, and representing the disciplines of student
                        journalism.
                    </p>
                </div>
                <div className="border-paper-edge flex items-end justify-between border-l-0 lg:justify-end lg:gap-8 lg:border-l lg:pl-8">
                    <span className="text-ink-soft text-xs font-semibold tracking-[0.16em] uppercase">Current roster</span>
                    <span className="font-display text-forest text-5xl leading-none">{String(people.length).padStart(2, '0')}</span>
                </div>
            </div>
            <ul className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {people.map((p) => {
                    const isExpanded = expandedProfileIds.has(p.id);
                    const profileDetailsId = `${id}-profile-${p.id}-details`;
                    const position =
                        p.section && p.position.trim().toLowerCase() === 'head'
                            ? `Head of ${p.section}`
                            : `${p.position}${p.section && p.position.trim().toLowerCase() !== 'head' && !p.position.toLowerCase().includes(p.section.toLowerCase()) ? ` · ${p.section}` : ''}`;

                    return (
                        <li
                            key={p.id}
                            role="button"
                            tabIndex={0}
                            aria-expanded={isExpanded}
                            aria-controls={profileDetailsId}
                            aria-label={`${isExpanded ? 'Collapse' : 'Explore'} profile for ${p.name}`}
                            onClick={(event) => {
                                if (!(event.target instanceof HTMLElement) || !event.target.closest('a')) toggleProfile(p.id);
                            }}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter' || event.key === ' ') {
                                    event.preventDefault();
                                    toggleProfile(p.id);
                                }
                            }}
                            data-expanded={isExpanded}
                            className="profile-card group border-forest-deep/20 bg-forest-deep relative isolate min-h-[26rem] w-full cursor-pointer overflow-hidden border text-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white sm:min-h-[26rem] xl:min-h-[27rem]"
                        >
                            {p.photo ? (
                                <img
                                    src={p.photo.url}
                                    alt={p.photo.alt}
                                    loading="lazy"
                                    onDoubleClick={() => setSelectedPhoto({ name: p.name, ...p.photo! })}
                                    className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${isExpanded ? 'scale-[1.035]' : 'scale-100'} group-hover:scale-[1.035]`}
                                />
                            ) : (
                                <span className="font-display absolute inset-0 flex items-center justify-center bg-[linear-gradient(145deg,#14532d,#0d3820)] text-7xl text-white/25">
                                    {p.name
                                        .split(/\s+/)
                                        .slice(0, 2)
                                        .map((part) => part[0])
                                        .join('')}
                                </span>
                            )}
                            <span className="absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(180deg,rgba(13,56,32,0)_0%,rgba(13,56,32,0.12)_32%,rgba(13,56,32,0.30)_100%)] backdrop-blur-md transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [mask-image:linear-gradient(to_top,#000_68%,transparent_100%)] motion-reduce:transition-none" />
                            <div className="profile-name-panel absolute right-0 bottom-0 left-0 z-10 bg-[#0d3820]/30 px-5 py-5 backdrop-blur-md sm:px-7 sm:py-6">
                                <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-white/75 uppercase">{position}</p>
                                <h3 className="font-display mt-2 max-w-xl text-2xl leading-tight font-semibold text-white sm:text-3xl">{p.name}</h3>
                                <span
                                    className={`mt-3 flex items-center justify-between border-t border-white/15 pt-3 text-xs font-semibold tracking-[0.12em] text-[#dcc58a] uppercase transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${isExpanded ? 'opacity-90' : 'translate-y-0 opacity-65 group-hover:translate-y-[-2px] group-hover:opacity-100 group-focus-visible:opacity-100'}`}
                                >
                                    <span>{isExpanded ? 'Hide details' : 'See details?'}</span>
                                    <span
                                        aria-hidden="true"
                                        className={`text-lg leading-none transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${isExpanded ? 'rotate-180' : 'rotate-90'}`}
                                    >
                                        →
                                    </span>
                                </span>
                            </div>
                            <div
                                id={profileDetailsId}
                                aria-hidden={!isExpanded}
                                className="profile-details-drop absolute inset-x-0 top-0 z-20 max-h-[72%] overflow-y-auto border-b border-white/10 bg-[#0d3820]/30 px-5 py-6 text-white shadow-[0_18px_45px_-24px_rgba(0,0,0,0.75)] backdrop-blur-lg sm:px-7"
                                data-open={isExpanded}
                            >
                                <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-[#dcc58a] uppercase">{position}</p>
                                {p.section && <p className="mt-2 text-sm text-white/70">{p.section}</p>}
                                {p.bio ? (
                                    <p className="mt-4 max-w-xl text-sm leading-7 text-white/90">{p.bio}</p>
                                ) : (
                                    <p className="mt-4 text-sm leading-7 text-white/70">Profile information has not been added yet.</p>
                                )}
                                {p.link_url && (
                                    <a
                                        href={p.link_url}
                                        className="mt-5 inline-flex text-sm font-semibold text-white underline decoration-white/40 underline-offset-4"
                                        rel="noopener noreferrer nofollow"
                                        target="_blank"
                                        onClick={(event) => event.stopPropagation()}
                                    >
                                        View profile <span aria-hidden="true">↗</span>
                                        <span className="sr-only"> for {p.name} (opens in a new tab)</span>
                                    </a>
                                )}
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
            <div>
                <section className="border-paper-edge border-t border-b py-10 sm:py-14 lg:py-16">
                    <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
                        <div>
                            <p className="text-brass-text text-xs font-semibold tracking-[0.18em] uppercase">KLD student publication</p>
                            <h1 className="font-display text-forest mt-5 max-w-4xl text-[2.75rem] leading-[0.98] font-semibold break-words sm:text-7xl lg:text-[6.5rem]">
                                About Los Sueños
                            </h1>
                            <p className="text-ink-soft mt-7 max-w-2xl text-lg leading-8 sm:text-xl">
                                Get to know the publication’s purpose, its editorial team, and the values behind its work.
                            </p>
                        </div>
                        <aside className="border-forest-deep/20 border-l pl-6 lg:mb-2">
                            <p className="text-brass-text text-xs font-semibold tracking-[0.16em] uppercase">Institutional affiliation</p>
                            <p className="font-display text-forest mt-3 text-2xl leading-tight font-semibold">Kolehiyo ng Lungsod ng Dasmariñas</p>
                            <p className="text-ink-soft mt-3 text-sm leading-6">
                                The official student publication, committed to truth and service to the KLD community.
                            </p>
                            {current.length > 0 && (
                                <p className="border-paper-edge text-ink-soft mt-5 border-t pt-4 text-sm">
                                    <span className="font-display text-forest mr-2 text-2xl">{String(current.length).padStart(2, '0')}</span>
                                    current {current.length === 1 ? 'member' : 'members'}
                                </p>
                            )}
                        </aside>
                    </div>
                </section>

                {pageSections.length > 0 && (
                    <nav
                        aria-label="On this page"
                        className="border-paper-edge flex flex-col gap-3 border-b py-4 sm:flex-row sm:items-center sm:gap-5 sm:py-5"
                    >
                        <p className="text-ink-soft shrink-0 text-xs font-semibold tracking-[0.14em] uppercase">On this page</p>
                        <ul className="flex flex-wrap gap-x-5 gap-y-3 sm:gap-x-6 sm:gap-y-2">
                            {pageSections.map((section) => (
                                <li key={section.id}>
                                    <a
                                        href={`#${section.id}`}
                                        className="text-forest decoration-brass/50 hover:decoration-brass focus-visible:outline-forest text-sm font-semibold underline decoration-1 underline-offset-8 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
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
                        <Statement id="mission" index="01" title="Our mission" text={content.about_mission} />
                        <Statement id="vision" index="02" title="Our vision" text={content.about_vision} />
                        <EditorialSection id="our-story" title="Our story" text={content.about_history} />
                        <EditorialSection id="editorial-principles" title="Editorial principles" text={content.about_principles} />
                        <People id="editorial-team" title="Editorial Board & Section Heads" people={current} />
                        <People id="former-members" title="Former members" people={former} />
                        {content.about_principles && (
                            <section className="border-forest-deep/20 bg-forest-deep border-t border-b px-6 py-10 text-white sm:px-10 sm:py-12">
                                <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-[#dcc58a] uppercase">Los Sueños commitment</p>
                                <p className="font-display mt-3 max-w-4xl text-3xl leading-tight font-semibold sm:text-4xl">
                                    Seeking truth, amplifying student voices, and documenting the life of the community with care.
                                </p>
                            </section>
                        )}
                    </>
                )}
            </div>
        </PublicLayout>
    );
}

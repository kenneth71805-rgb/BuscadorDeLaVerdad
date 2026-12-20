import PublicLayout, { NavCategory } from '@/components/public-layout';
import Reveal from '@/components/reveal';
import TeamMemberCard, { TeamMemberProfile } from '@/components/team-member-card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { getMemberPosition, getMemberSlug } from '@/lib/about';
import { Head } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

type Profile = TeamMemberProfile;

type Props = {
    nav: NavCategory[];
    content: Record<string, string | null>;
    current: Profile[];
    former: Profile[];
};

type PageSection = { id: string; label: string; available: boolean };

function useScrollSpy(sectionIds: string[]): string {
    const [active, setActive] = useState(sectionIds[0] ?? '');

    useEffect(() => {
        if (sectionIds.length === 0) return;
        const elements = sectionIds
            .map((id) => document.getElementById(id))
            .filter((element): element is HTMLElement => element !== null);

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visible[0]?.target.id) setActive(visible[0].target.id);
            },
            { rootMargin: '-25% 0px -55% 0px', threshold: 0 },
        );
        elements.forEach((element) => observer.observe(element));
        return () => observer.disconnect();
    }, [sectionIds]);

    return active;
}

function StatementSection({
    id,
    index,
    title,
    text,
    dark = false,
}: {
    id: string;
    index: string;
    title: string;
    text: string | null;
    dark?: boolean;
}) {
    if (!text) return null;

    return (
        <section
            id={id}
            tabIndex={-1}
            role={['mission', 'vision'].includes(id) ? 'tabpanel' : undefined}
            aria-labelledby={['mission', 'vision'].includes(id) ? `tab-${id}` : `${id}-heading`}
            className={`scroll-mt-28 py-12 sm:py-16 ${dark ? 'bg-forest-deep -mx-4 px-4 text-white sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8' : 'border-paper-edge border-t'}`}
        >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-4 lg:sticky lg:top-28">
                    <p className={`font-display text-3xl leading-none ${dark ? 'text-gold' : 'text-brass-text'}`}>{index}</p>
                    <h2 id={`${id}-heading`} className={`font-display mt-3 text-[clamp(2rem,4vw,3.25rem)] leading-tight font-semibold ${dark ? 'text-white' : 'text-forest'}`}>
                        {title}
                    </h2>
                </div>
                <Reveal className={`lg:col-span-8 font-serif text-[clamp(1.375rem,2.2vw,2rem)] leading-[1.45] ${dark ? 'text-white/90' : 'text-ink-soft'}`} delay={60}>
                    {text.split(/\n{2,}/).map((paragraph, paragraphIndex) => (
                        <p key={paragraphIndex} className="mb-5 max-w-[68ch] last:mb-0">{paragraph}</p>
                    ))}
                </Reveal>
            </div>
        </section>
    );
}

function PageSubnav({ sections }: { sections: PageSection[] }) {
    const tabs = useMemo(
        () => sections.filter((section) => section.available && ['mission', 'vision', 'editorial-team'].includes(section.id)),
        [sections],
    );
    const ids = useMemo(() => tabs.map((section) => section.id), [tabs]);
    const observedActiveId = useScrollSpy(ids);
    const reducedMotion = useReducedMotion();
    const [activeId, setActiveId] = useState(ids.includes(window.location.hash.slice(1)) ? window.location.hash.slice(1) : (ids[0] ?? ''));
    const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

    useEffect(() => {
        if (observedActiveId) setActiveId(observedActiveId);
    }, [observedActiveId]);

    useEffect(() => {
        const syncHash = () => {
            const hash = window.location.hash.slice(1);
            if (ids.includes(hash)) setActiveId(hash);
        };
        syncHash();
        window.addEventListener('hashchange', syncHash);
        return () => window.removeEventListener('hashchange', syncHash);
    }, [ids]);

    if (tabs.length === 0) return null;

    const activate = (id: string, moveFocus = false) => {
        const target = document.getElementById(id);
        if (!target) return;
        setActiveId(id);
        history.replaceState(null, '', `#${id}`);
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        if (moveFocus) tabRefs.current[ids.indexOf(id)]?.focus();
    };

    return (
        <div className="border-paper-edge bg-paper/95 sticky top-[58px] z-20 border-b backdrop-blur">
            <div role="tablist" aria-label="About sections" className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 font-sans text-sm sm:px-6 lg:px-8">
                {tabs.map((tab, index) => (
                    <button
                        key={tab.id}
                        ref={(element) => { tabRefs.current[index] = element; }}
                        type="button"
                        role="tab"
                        id={`tab-${tab.id}`}
                        aria-controls={tab.id}
                        aria-selected={activeId === tab.id}
                        tabIndex={activeId === tab.id ? 0 : -1}
                        onClick={() => activate(tab.id)}
                        onKeyDown={(event) => {
                            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                            event.preventDefault();
                            const nextIndex =
                                event.key === 'Home' ? 0 :
                                event.key === 'End' ? tabs.length - 1 :
                                (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
                            activate(tabs[nextIndex].id, true);
                        }}
                        className={`relative inline-flex min-h-12 shrink-0 items-center border-b-2 px-4 font-semibold transition-colors ${
                            activeId === tab.id ? 'border-gold text-forest' : 'border-transparent text-ink-soft hover:text-forest'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

function RosterGrid({
    id,
    title,
    people,
    onOpen,
}: {
    id: string;
    title: string;
    people: Profile[];
    onOpen: (profile: Profile, trigger: HTMLElement) => void;
}) {
    if (people.length === 0) return null;
    const editorInChief = people.find((profile) =>
        `${profile.position} ${profile.section ?? ''}`.toLowerCase().includes('editor-in-chief'),
    );
    const remaining = editorInChief ? people.filter((profile) => profile.id !== editorInChief.id) : people;
    const groups = remaining.reduce<Map<string, Profile[]>>((result, profile) => {
        const name = profile.section?.trim() || 'Editorial Board';
        result.set(name, [...(result.get(name) ?? []), profile]);
        return result;
    }, new Map());

    return (
        <section
            id={id}
            tabIndex={-1}
            role={id === 'editorial-team' ? 'tabpanel' : undefined}
            aria-labelledby={id === 'editorial-team' ? 'tab-editorial-team' : `${id}-heading`}
            className="scroll-mt-28 py-12 sm:py-16"
        >
            <Reveal>
                <div className="border-paper-edge flex items-end justify-between border-b pb-6">
                    <div>
                        <p className="text-brass-text mt-5 font-sans text-xs font-semibold tracking-[0.16em] uppercase">The people behind the publication</p>
                        <h2 id={`${id}-heading`} className="font-display text-forest mt-2 text-[clamp(2rem,4vw,3.25rem)] leading-tight">{title}</h2>
                    </div>
                    <div className="border-paper-edge hidden min-w-28 rounded-lg border px-4 py-3 text-right font-sans sm:block">
                        <p className="text-ink-soft text-xs font-semibold tracking-[0.12em] uppercase">Current roster</p>
                        <p className="font-display text-forest mt-1 text-4xl leading-none">{people.length}</p>
                    </div>
                </div>
            </Reveal>
            {editorInChief && (
                <ul className="mt-7 roster-grid roster-feature-grid" aria-label="Editor-in-Chief">
                    <Reveal as="li" className="md:col-span-2">
                        <TeamMemberCard profile={editorInChief} onOpen={onOpen} feature />
                    </Reveal>
                </ul>
            )}
            {Array.from(groups.entries()).map(([groupName, profiles]) => (
                <div key={groupName} className="mt-10">
                    <h3 className="border-paper-edge border-b pb-3 font-sans text-sm font-semibold tracking-[0.14em] text-forest uppercase">{groupName}</h3>
                    <ul className="mt-5 roster-grid" aria-label={groupName}>
                        {profiles.map((profile, index) => (
                            <Reveal key={profile.id} delay={Math.min(index * 60, 400)} as="li">
                                <TeamMemberCard profile={profile} onOpen={onOpen} />
                            </Reveal>
                        ))}
                    </ul>
                </div>
            ))}
        </section>
    );
}

function ProfileDialog({
    profiles,
    openProfile,
    onClose,
}: {
    profiles: Profile[];
    openProfile: Profile | null;
    onClose: () => void;
}) {
    const [selectedId, setSelectedId] = useState<number | null>(openProfile?.id ?? null);
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        setSelectedId(openProfile?.id ?? null);
        setImageFailed(false);
    }, [openProfile]);

    useEffect(() => setImageFailed(false), [selectedId]);

    const index = profiles.findIndex((profile) => profile.id === selectedId);
    const profile = index >= 0 ? profiles[index] : null;

    const move = (direction: -1 | 1) => {
        if (!profile || profiles.length < 2) return;
        const next = (index + direction + profiles.length) % profiles.length;
        const nextProfile = profiles[next];
        setSelectedId(nextProfile.id);
        history.replaceState(null, '', `#member-${getMemberSlug(nextProfile.name)}`);
    };

    useEffect(() => {
        if (!profile) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'ArrowLeft') move(-1);
            if (event.key === 'ArrowRight') move(1);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    });

    if (!profile) return null;

    const position = getMemberPosition(profile.position, profile.section);
    const close = () => {
        onClose();
        if (window.location.hash.startsWith('#member-')) history.replaceState(null, '', window.location.pathname + window.location.search);
    };

    return (
        <Dialog open={openProfile !== null} onOpenChange={(open) => !open && close()}>
            <DialogContent
                className="bg-paper text-ink max-h-[calc(100vh-2rem)] w-[calc(100%-1rem)] max-w-4xl overflow-y-auto border border-paper-edge p-0 shadow-xl"
                onOpenAutoFocus={(event) => {
                    event.preventDefault();
                    document.querySelector<HTMLButtonElement>('#member-dialog-close')?.focus();
                }}
            >
                <DialogTitle className="sr-only">{profile.name}</DialogTitle>
                <DialogDescription className="sr-only">{position}</DialogDescription>
                <button id="member-dialog-close" type="button" onClick={close} aria-label="Close profile" className="border-paper-edge text-forest absolute right-4 top-4 z-10 flex size-11 items-center justify-center rounded-full border bg-white focus-visible:outline-2 focus-visible:outline-offset-2">
                    <X aria-hidden="true" className="size-5" />
                </button>
                <div className="grid md:grid-cols-[minmax(18rem,.9fr)_minmax(0,1.1fr)]">
                    {profile.photo && !imageFailed ? (
                        <div className="bg-paper-edge/30 aspect-[4/5] max-h-[70vh] overflow-hidden">
                            <img
                                src={profile.photo.large_url}
                                alt={`${profile.name}, ${position}`}
                                width={800}
                                height={1000}
                                loading="lazy"
                                decoding="async"
                                onError={() => setImageFailed(true)}
                                style={{ viewTransitionName: `member-${getMemberSlug(profile.name)}` }}
                                className="h-full w-full object-cover object-top"
                            />
                        </div>
                    ) : (
                        <div className="bg-[linear-gradient(145deg,#14532d,#0d3820)] text-white font-display flex aspect-[4/5] items-center justify-center text-6xl" aria-label={`Portrait placeholder for ${profile.name}, ${position}`}>
                            {profile.name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')}
                        </div>
                    )}
                    <div className="flex min-h-[24rem] flex-col p-6 sm:p-8">
                        <p className="text-brass-text font-sans text-xs font-semibold uppercase">{position}</p>
                        <h2 className="font-display text-forest mt-2 text-3xl leading-tight">{profile.name}</h2>
                        {profile.bio && <p className="text-ink-soft mt-5 max-w-[65ch] font-serif text-lg leading-8">{profile.bio}</p>}
                        {profile.link_url && (
                            <a href={profile.link_url} target="_blank" rel="noopener noreferrer nofollow" className="text-forest mt-5 inline-flex min-h-11 items-center gap-2 font-sans text-sm font-semibold underline underline-offset-4">
                                {profile.link_url.startsWith('mailto:') ? 'Email' : 'View social/profile link'}
                                <ArrowRight aria-hidden="true" className="size-4" />
                            </a>
                        )}
                        {profiles.length > 1 && (
                            <div className="border-paper-edge mt-auto flex items-center justify-between border-t pt-5">
                                <button type="button" onClick={() => move(-1)} className="text-forest inline-flex min-h-11 items-center gap-2 font-sans text-sm font-semibold">
                                    <ArrowLeft aria-hidden="true" className="size-4" /> Previous
                                </button>
                                <button type="button" onClick={() => move(1)} className="text-forest inline-flex min-h-11 items-center gap-2 font-sans text-sm font-semibold">
                                    Next <ArrowRight aria-hidden="true" className="size-4" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default function About({ nav, content, current, former }: Props) {
    const reducedMotion = useReducedMotion();
    const [openProfile, setOpenProfile] = useState<Profile | null>(null);
    const triggerRef = useRef<HTMLElement | null>(null);

    const eligibleProfiles = useMemo(() => [...current, ...former], [current, former]);

    useEffect(() => {
        const openFromHash = () => {
            const hash = window.location.hash;
            if (!hash.startsWith('#member-')) return;
            const slug = hash.slice('#member-'.length);
            const profile = eligibleProfiles.find((member) => getMemberSlug(member.name) === slug);
            if (profile) setOpenProfile(profile);
        };
        openFromHash();
        window.addEventListener('hashchange', openFromHash);
        return () => window.removeEventListener('hashchange', openFromHash);
    }, [eligibleProfiles]);

    const openMember = (profile: Profile, trigger: HTMLElement) => {
        triggerRef.current = trigger;
        history.replaceState(null, '', `#member-${getMemberSlug(profile.name)}`);
        if (!reducedMotion && 'startViewTransition' in document) {
            document.startViewTransition?.(() => setOpenProfile(profile));
        } else {
            setOpenProfile(profile);
        }
    };

    const closeMember = () => {
        setOpenProfile(null);
        window.requestAnimationFrame(() => triggerRef.current?.focus());
    };

    const pageSections: PageSection[] = [
        { id: 'our-story', label: 'Our story', available: Boolean(content.about_history) },
        { id: 'mission', label: 'Mission', available: Boolean(content.about_mission) },
        { id: 'vision', label: 'Vision', available: Boolean(content.about_vision) },
        { id: 'editorial-principles', label: 'Editorial principles', available: Boolean(content.about_principles) },
        { id: 'editorial-team', label: 'Editorial team', available: current.length > 0 },
        { id: 'former-members', label: 'Former members', available: former.length > 0 },
    ];

    const empty =
        !content.about_history &&
        !content.about_mission &&
        !content.about_vision &&
        !content.about_principles &&
        current.length === 0 &&
        former.length === 0;

    return (
        <PublicLayout nav={nav}>
            <Head title="About">
                <meta name="description" content={content.about_mission || 'About Los Sueños, the official student publication of Kolehiyo ng Lungsod ng Dasmariñas.'} />
            </Head>

            <section aria-labelledby="about-title" className="border-paper-edge border-t border-b py-8 sm:py-10">
                <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
                    <div className="border-paper-edge flex items-start border-b pb-5 lg:col-span-3 lg:border-r lg:border-b-0 lg:pb-0 lg:pr-6">
                        <div>
                            <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">KLD student</p>
                            <p className="text-forest font-display mt-1 text-xl font-semibold">Publication</p>
                        </div>
                    </div>
                    <div className="min-w-0 lg:col-span-6 lg:px-2">
                        <h1
                            id="about-title"
                            className="font-display text-forest text-[clamp(2.75rem,7vw,6rem)] leading-[0.92] font-semibold"
                            style={{ animation: reducedMotion ? 'none' : 'hero-title-enter 600ms cubic-bezier(0.22,1,0.36,1) 60ms 1 both' }}
                        >
                            About Los Sueños
                        </h1>
                        <p className="text-ink-soft mt-5 max-w-2xl font-serif text-[clamp(1.125rem,2vw,1.25rem)] leading-8">
                            Get to know the publication’s purpose, its editorial team, and the values behind its work.
                        </p>
                    </div>
                    <dl className="border-paper-edge border-t pt-5 font-sans text-sm lg:col-span-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                        <dt className="text-brass-text text-xs font-semibold tracking-[0.16em] uppercase">Institutional affiliation</dt>
                        <dd className="font-display text-forest mt-2 text-lg leading-tight font-semibold">Kolehiyo ng Lungsod ng Dasmariñas</dd>
                    </dl>
                </div>
            </section>

            <PageSubnav sections={pageSections} />

            {empty ? (
                <p className="border-paper-edge text-ink-soft my-12 border-y py-10 text-center font-sans text-sm">
                    Information about the publication will appear here soon.
                </p>
            ) : (
                <>
                    {content.about_history && (
                        <section id="our-story" tabIndex={-1} aria-labelledby="our-story-heading" className="border-paper-edge scroll-mt-28 border-b py-12 sm:py-16">
                            <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-start">
                                <p className="text-brass-text font-display text-3xl lg:col-span-2">03</p>
                                <div className="lg:col-span-10">
                                    <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">The publication</p>
                                    <h2 id="our-story-heading" className="font-display text-forest mt-2 text-[clamp(2rem,4vw,3.25rem)]">Our story</h2>
                                    <div className="text-ink-soft mt-5 max-w-[68ch] font-serif text-lg leading-8">
                                        {content.about_history.split(/\n{2,}/).map((paragraph, index) => (
                                            <p key={index} className="mb-5 last:mb-0">{paragraph}</p>
                                        ))}
                                    </div>
                                </div>
                            </Reveal>
                        </section>
                    )}

                    <StatementSection id="mission" index="01" title="Our mission" text={content.about_mission} />
                    <StatementSection id="vision" index="02" title="Our vision" text={content.about_vision} dark />
                    <StatementSection id="editorial-principles" index="04" title="Editorial principles" text={content.about_principles} />

                    <RosterGrid id="editorial-team" title="Editorial Board & Section Heads" people={current} onOpen={openMember} />
                    <RosterGrid id="former-members" title="Former members" people={former} onOpen={openMember} />
                </>
            )}

            <ProfileDialog profiles={eligibleProfiles} openProfile={openProfile} onClose={closeMember} />
        </PublicLayout>
    );
}

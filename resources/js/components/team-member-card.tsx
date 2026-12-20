import { getMemberSlug } from '@/lib/about';
import { useState } from 'react';

export type TeamMemberProfile = {
    id: number;
    name: string;
    position: string;
    section: string | null;
    bio: string | null;
    link_url: string | null;
    photo: { url: string; large_url: string; alt: string } | null;
};

type TeamMemberCardProps = {
    profile: TeamMemberProfile;
    onOpen: (profile: TeamMemberProfile, trigger: HTMLElement) => void;
    feature?: boolean;
};

function initials(name: string): string {
    return name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export default function TeamMemberCard({ profile, onOpen, feature = false }: TeamMemberCardProps) {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);
    const slug = getMemberSlug(profile.name);
    const section = profile.section?.trim() || null;
    const positionTitle =
        section && profile.position.trim().toLowerCase() === 'head'
            ? `Head of ${section}`
            : profile.position.trim();
    const photoUrl = profile.photo?.url;
    const showFallback = !photoUrl || imageFailed;

    return (
        <article
            id={`member-${slug}`}
            role="button"
            tabIndex={0}
            onClick={(event) => onOpen(profile, event.currentTarget)}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onOpen(profile, event.currentTarget);
                }
            }}
            className={`team-member-card group flex h-full cursor-pointer flex-col ${feature ? 'team-member-feature md:flex-row' : ''}`}
        >
            <div className="team-member-photo relative aspect-[4/5] w-full overflow-hidden">
                {!imageLoaded && !showFallback && (
                    <div className="absolute inset-0 animate-pulse bg-paper-edge/70" aria-hidden="true" />
                )}
                {showFallback ? (
                    <div
                        className="text-white font-display flex h-full items-center justify-center bg-[linear-gradient(145deg,#14532d,#0d3820)] text-5xl"
                        role="img"
                        aria-label={`Portrait placeholder for ${profile.name}, ${positionTitle}`}
                    >
                        {initials(profile.name)}
                    </div>
                ) : (
                    // Poster-style graphics should be replaced with plain portraits: their embedded names/roles duplicate card text.
                    <img
                        src={photoUrl}
                        alt={`Portrait of ${profile.name}, ${positionTitle}`}
                        width={800}
                        height={1000}
                        loading="lazy"
                        decoding="async"
                        onLoad={() => setImageLoaded(true)}
                        onError={() => setImageFailed(true)}
                        className={`h-full w-full object-cover object-top transition-[opacity,transform] duration-200 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                        style={{ viewTransitionName: `member-${slug}` }}
                    />
                )}
            </div>
            <div className="flex min-h-0 flex-1 flex-col px-1 pt-4">
                <p className="team-member-position line-clamp-2 text-brass-text font-sans text-sm font-bold leading-5">
                    {positionTitle}
                </p>
                {section && (
                    <p className="text-ink-soft mt-1 font-sans text-xs leading-4">{section}</p>
                )}
                <h3 className="font-display text-forest mt-2 text-balance text-[clamp(1.2rem,1.7vw,1.55rem)] leading-tight">
                    {profile.name}
                </h3>
                <p className="text-forest mt-auto pt-3 font-sans text-sm font-semibold underline decoration-transparent underline-offset-4 group-hover:decoration-current">
                    View profile
                </p>
            </div>
        </article>
    );
}

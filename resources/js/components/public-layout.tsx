import AssistantWidget from '@/components/assistant-widget';
import BrandMark from '@/components/brand-mark';
import { FooterLegalDialog } from '@/components/legal-documents';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useAppearance } from '@/hooks/use-appearance';
import { type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { ArrowUp, ChevronDown, Menu, Monitor, Moon, Pause, Play, Search, Sun, X } from 'lucide-react';
import { CSSProperties, FormEventHandler, MouseEvent, PropsWithChildren, useEffect, useRef, useState } from 'react';

export type NavCategory = { name: string; slug: string };
export type TickerItem = { label: string; title: string; href: string };

export type Card = {
    title: string;
    subtitle: string | null;
    excerpt: string;
    category: { name: string; slug: string };
    author: string;
    published_at: string | null;
    minutes: number;
    url: string;
    image: {
        url: string;
        alt: string;
        caption: string | null;
        credit: string | null;
        credit_attribution: string | null;
        width: number;
        height: number;
    } | null;
};

type SearchSuggestion = {
    type: 'story' | 'issue';
    title: string;
    category: string | null;
    excerpt: string;
    url: string;
};

const TRANSITION_OVERLAY_DELAY_MS = 30;
const TRANSITION_LOGO_DELAY_MS = 220;
const TRANSITION_LOGO_HOLD_MS = 120;
const TRANSITION_FADE_DURATION_MS = 500;

function isSearchSuggestion(value: unknown): value is SearchSuggestion {
    return (
        typeof value === 'object' &&
        value !== null &&
        'type' in value &&
        (value.type === 'story' || value.type === 'issue') &&
        'title' in value &&
        typeof value.title === 'string' &&
        'category' in value &&
        (typeof value.category === 'string' || value.category === null) &&
        'excerpt' in value &&
        typeof value.excerpt === 'string' &&
        'url' in value &&
        typeof value.url === 'string'
    );
}

export function formatDate(iso: string | null): string {
    return iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '';
}

export default function PublicLayout({ nav, ticker = [], children }: PropsWithChildren<{ nav: NavCategory[]; ticker?: TickerItem[] }>) {
    const page = usePage<SharedData>();
    const initialQuery = new URLSearchParams(page.url.split('?')[1] ?? '').get('q') ?? '';
    const [q, setQ] = useState(initialQuery);
    const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
    const [searchOpen, setSearchOpen] = useState(initialQuery.trim().length >= 2);
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [homeTransition, setHomeTransition] = useState(false);
    const [showTransitionOverlay, setShowTransitionOverlay] = useState(false);
    const [showTransitionLogo, setShowTransitionLogo] = useState(false);
    const [showBackToTop, setShowBackToTop] = useState(false);
    const [showCompactNav, setShowCompactNav] = useState(false);
    const [tickerPaused, setTickerPaused] = useState(false);
    const [tickerInteractionPaused, setTickerInteractionPaused] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [logoAnimated, setLogoAnimated] = useState(() => {
        try {
            return sessionStorage.getItem('los-suenos-logo') === 'seen';
        } catch {
            return false;
        }
    });
    const transitionTimers = useRef<number[]>([]);
    const { appearance, updateAppearance } = useAppearance();
    const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
    const { assistant } = page.props;
    const currentPath = page.url.split('?')[0];

    useEffect(() => {
        const query = q.trim();
        setSuggestions([]);
        setSearchError(null);

        if (query.length < 2) {
            setIsSearching(false);
            return;
        }

        const controller = new AbortController();
        setIsSearching(true);

        const timeout = window.setTimeout(async () => {
            try {
                const response = await fetch(`/search/suggestions?q=${encodeURIComponent(query)}`, {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });
                if (!response.ok) {
                    throw new Error(`Search suggestions request failed with status ${response.status}`);
                }

                const payload: unknown = await response.json();
                if (!Array.isArray(payload) || !payload.every(isSearchSuggestion)) {
                    throw new Error('Search suggestions response had an unexpected format');
                }

                setSuggestions(payload);
            } catch {
                if (!controller.signal.aborted) {
                    setSearchError('Search is temporarily unavailable. Please try again.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsSearching(false);
                }
            }
        }, 250);

        return () => {
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [q]);

    useEffect(() => {
        return () => transitionTimers.current.forEach(window.clearTimeout);
    }, []);

    useEffect(() => {
        const syncTheme = () => setIsDark(document.documentElement.classList.contains('dark'));
        syncTheme();

        const observer = new MutationObserver(syncTheme);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const syncScroll = () => {
            setShowBackToTop(window.scrollY > 400);
            const max = document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
        };
        syncScroll();
        window.addEventListener('scroll', syncScroll, { passive: true });
        return () => window.removeEventListener('scroll', syncScroll);
    }, []);

    useEffect(() => {
        const syncNav = () => setShowCompactNav(window.scrollY > 96);
        syncNav();
        window.addEventListener('scroll', syncNav, { passive: true });
        return () => window.removeEventListener('scroll', syncNav);
    }, []);

    useEffect(() => {
        if (!logoAnimated) {
            try {
                sessionStorage.setItem('los-suenos-logo', 'seen');
            } catch {
                // Storage may be unavailable in privacy modes.
            }
        }
    }, [logoAnimated]);

    useEffect(() => {
        const syncDisclosure = (details: HTMLDetailsElement) => {
            const summary = details.querySelector<HTMLElement>('summary');
            summary?.setAttribute('aria-expanded', details.open ? 'true' : 'false');
        };
        const detailsElements = Array.from(document.querySelectorAll<HTMLDetailsElement>('nav details'));
        detailsElements.forEach((details) => {
            syncDisclosure(details);
            details.addEventListener('toggle', () => syncDisclosure(details));
            const summary = details.querySelector<HTMLElement>('summary');
            const handleSummaryKeyDown = (event: KeyboardEvent) => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                    event.preventDefault();
                    details.open = true;
                    window.requestAnimationFrame(() => {
                        const links = Array.from(details.querySelectorAll<HTMLElement>('a'));
                        (event.key === 'ArrowDown' ? links[0] : links[links.length - 1])?.focus();
                    });
                }
            };
            summary?.addEventListener('keydown', handleSummaryKeyDown);
            (details as HTMLDetailsElement & { __summaryKeyHandler?: (event: KeyboardEvent) => void }).__summaryKeyHandler = handleSummaryKeyDown;
        });
        return () => {
            detailsElements.forEach((details) => {
                details.removeEventListener('toggle', () => syncDisclosure(details));
                const summary = details.querySelector<HTMLElement>('summary');
                const handler = (details as HTMLDetailsElement & { __summaryKeyHandler?: (event: KeyboardEvent) => void }).__summaryKeyHandler;
                if (handler) summary?.removeEventListener('keydown', handler);
            });
        };
    }, []);

    useEffect(() => {
        const closeSectionsMenu = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') {
                return;
            }
            document.querySelectorAll<HTMLDetailsElement>('nav details[open]').forEach((details) => {
                details.open = false;
                details.querySelector<HTMLElement>('summary')?.focus();
            });
        };
        const closeSectionsOutside = (event: MouseEvent) => {
            document.querySelectorAll<HTMLDetailsElement>('nav details[open]').forEach((details) => {
                if (!details.contains(event.target as Node)) {
                    details.open = false;
                }
            });
        };
        document.addEventListener('keydown', closeSectionsMenu);
        document.addEventListener('mousedown', closeSectionsOutside);
        return () => {
            document.removeEventListener('keydown', closeSectionsMenu);
            document.removeEventListener('mousedown', closeSectionsOutside);
        };
    }, []);

    const completeGuestTransition = () => {
        transitionTimers.current.forEach(window.clearTimeout);
        transitionTimers.current = [];
        setShowTransitionOverlay(false);
        setHomeTransition(false);
    };

    const navigateGuestPage = (href: string) => {
        transitionTimers.current.forEach(window.clearTimeout);
        transitionTimers.current = [];
        setMobileMenuOpen(false);

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            router.visit(href, { preserveScroll: false });
            return;
        }

        setHomeTransition(true);
        setShowTransitionOverlay(false);
        setShowTransitionLogo(false);
        transitionTimers.current.push(
            window.setTimeout(() => setShowTransitionOverlay(true), TRANSITION_OVERLAY_DELAY_MS),
            window.setTimeout(() => setShowTransitionLogo(true), TRANSITION_LOGO_DELAY_MS),
            window.setTimeout(
                () => {
                    router.visit(href, {
                        preserveScroll: false,
                        onFinish: () => {
                            setShowTransitionLogo(false);
                            transitionTimers.current.push(window.setTimeout(completeGuestTransition, TRANSITION_FADE_DURATION_MS + 100));
                        },
                    });
                },
                TRANSITION_LOGO_DELAY_MS + TRANSITION_FADE_DURATION_MS + TRANSITION_LOGO_HOLD_MS,
            ),
        );
    };

    const handleGuestNavigation = (event: MouseEvent<HTMLDivElement>) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }

        const anchor = (event.target as HTMLElement).closest('a');
        if (!anchor) {
            return;
        }

        const href = anchor.getAttribute('href');
        if (
            !href ||
            anchor.hasAttribute('download') ||
            href.startsWith('#') ||
            href.startsWith('mailto:') ||
            href.startsWith('tel:') ||
            href === '/login' ||
            anchor.target === '_blank'
        ) {
            return;
        }

        const destination = new URL(href, window.location.href);
        if (destination.origin !== window.location.origin) {
            return;
        }

        if (`${destination.pathname}${destination.search}` === `${window.location.pathname}${window.location.search}`) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        navigateGuestPage(`${destination.pathname}${destination.search}${destination.hash}`);
    };

    const navigationLinkClass = (href: string) =>
        `motion-link relative block shrink-0 border-b-2 px-3 py-2.5 font-sans text-sm font-medium whitespace-nowrap transition-[border-color,color] duration-200 ${
            currentPath === href ? 'border-forest text-forest' : 'border-transparent text-ink-soft hover:border-brass/60 hover:text-forest'
        }`;

    const search: FormEventHandler = (e) => {
        e.preventDefault();
        setSearchOpen(q.trim().length >= 2);
    };

    const renderSearchForm = (id: string, wrapperClassName: string) => {
        const normalizedQuery = q.trim();
        const showSuggestions = searchOpen && normalizedQuery.length >= 2;

        return (
            <div
                className={`relative ${wrapperClassName}`}
                onBlur={(event) => {
                    if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                        setSearchOpen(false);
                    }
                }}
                onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                        setSearchOpen(false);
                    }
                }}
            >
                <form
                    onSubmit={search}
                    role="search"
                    aria-label="Search stories"
                    className="border-paper-edge focus-within:border-forest/40 focus-within:ring-forest/10 flex w-full overflow-hidden rounded-full border bg-white shadow-sm transition-[border-color,box-shadow] focus-within:ring-2"
                >
                    <label htmlFor={id} className="sr-only">
                        Search stories
                    </label>
                    <input
                        id={id}
                        value={q}
                        onChange={(event) => {
                            setQ(event.target.value);
                            setSearchOpen(event.target.value.trim().length >= 2);
                        }}
                        onFocus={() => {
                            if (normalizedQuery.length >= 2) {
                                setSearchOpen(true);
                            }
                        }}
                        aria-autocomplete="list"
                        aria-expanded={showSuggestions}
                        aria-controls={`${id}-suggestions`}
                        placeholder="Search stories"
                        className="text-ink placeholder:text-ink-soft/70 min-w-0 flex-1 bg-transparent py-2.5 pr-1 pl-4 font-sans text-sm outline-none"
                    />
                    {q && (
                        <button
                            type="button"
                            onClick={() => {
                                setQ('');
                                setSearchOpen(false);
                            }}
                            aria-label="Clear search"
                            className="text-ink-soft hover:text-forest flex shrink-0 items-center px-2"
                        >
                            <X aria-hidden="true" className="size-4" />
                        </button>
                    )}
                    <button
                        type="submit"
                        aria-label="Search stories"
                        className="bg-forest hover:bg-forest-deep flex shrink-0 items-center justify-center px-4 text-white transition-colors"
                    >
                        <Search aria-hidden="true" className="size-4" />
                    </button>
                </form>
                {showSuggestions && (
                    <div
                        id={`${id}-suggestions`}
                        aria-label="Story search suggestions"
                        className="border-paper-edge absolute top-full left-0 z-50 mt-2 max-h-80 w-full overflow-y-auto rounded-lg border bg-white shadow-lg"
                        role="region"
                    >
                        {isSearching ? (
                            <p className="text-ink-soft px-4 py-3 font-sans text-sm" role="status">
                                Searching stories...
                            </p>
                        ) : searchError ? (
                            <p className="text-ink-soft px-4 py-3 font-sans text-sm" role="alert">
                                {searchError}
                            </p>
                        ) : suggestions.length > 0 ? (
                            <ul id={`${id}-suggestion-list`} className="divide-paper-edge divide-y" role="listbox">
                                {suggestions.map((suggestion) => (
                                    <li key={suggestion.url} role="option" aria-selected={false}>
                                        <Link
                                            href={suggestion.url}
                                            className="hover:bg-paper-edge/70 focus-visible:bg-paper-edge/70 block px-4 py-3 font-sans transition-colors"
                                        >
                                            <span
                                                className={`inline-flex rounded-full px-2 py-0.5 text-[0.6rem] font-semibold tracking-wider uppercase ${
                                                    suggestion.type === 'issue' ? 'bg-brass/15 text-brass-text' : 'bg-forest/10 text-forest'
                                                }`}
                                            >
                                                {suggestion.type === 'issue' ? 'Issue' : 'Story'}
                                            </span>
                                            {suggestion.category && (
                                                <span className="text-ink-soft ml-2 text-[0.65rem] tracking-wide uppercase">
                                                    {suggestion.category}
                                                </span>
                                            )}
                                            <span className="text-ink mt-0.5 block text-sm font-semibold">{suggestion.title}</span>
                                            <span className="text-ink-soft mt-1 line-clamp-2 block text-xs">{suggestion.excerpt}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-ink-soft px-4 py-3 font-sans text-sm" role="status">
                                No published stories match “{normalizedQuery}”.
                            </p>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <>
            <div
                onClickCapture={handleGuestNavigation}
                className={`guest-public bg-paper text-ink selection:bg-forest/15 min-h-screen font-serif ${
                    homeTransition ? 'opacity-0 transition-opacity duration-700 ease-[cubic-bezier(0.4,0,0.2,1)]' : 'opacity-100 transition-none'
                }`}
            >
                <a href="#main" className="text-forest sr-only focus:not-sr-only focus:absolute focus:z-[120] focus:bg-white focus:px-4 focus:py-3">
                    Skip to main content
                </a>

                <header className="border-paper-edge border-b bg-white">
                    <div className="border-paper-edge/80 bg-paper/70 border-b">
                        <div className="text-ink-soft mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 font-sans text-sm tracking-wide sm:px-6 lg:px-8">
                            <span className="truncate">Kolehiyo ng Lungsod ng Dasmariñas</span>
                            <div className="flex items-center gap-3">
                                <details className="group relative">
                                    <summary
                                        aria-label="Theme preference"
                                        className="border-paper-edge text-forest focus-visible:outline-forest bg-paper/60 flex size-10 cursor-pointer list-none items-center justify-center rounded-full border transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden"
                                    >
                                        {appearance === 'system' ? <Monitor aria-hidden="true" className="size-4" /> : appearance === 'dark' ? <Moon aria-hidden="true" className="size-4" /> : <Sun aria-hidden="true" className="size-4" />}
                                    </summary>
                                    <div className="border-paper-edge absolute right-0 z-50 mt-2 w-36 rounded-lg border bg-white p-1.5 font-sans text-sm shadow-lg">
                                        {(['light', 'dark', 'system'] as const).map((mode) => (
                                            <button
                                                key={mode}
                                                type="button"
                                                aria-pressed={appearance === mode}
                                                onClick={() => updateAppearance(mode)}
                                                className={`flex min-h-10 w-full items-center gap-2 rounded-md px-3 py-2 text-left capitalize ${
                                                    appearance === mode ? 'bg-paper text-forest font-semibold' : 'text-ink hover:bg-paper'
                                                }`}
                                            >
                                                {mode === 'light' ? <Sun aria-hidden="true" className="size-4" /> : mode === 'dark' ? <Moon aria-hidden="true" className="size-4" /> : <Monitor aria-hidden="true" className="size-4" />}
                                                {mode}
                                            </button>
                                        ))}
                                    </div>
                                </details>
                                <Link
                                    href={page.props.auth?.user ? '/dashboard' : '/login'}
                                    className="text-forest decoration-paper-edge hover:decoration-forest focus-visible:outline-forest shrink-0 text-sm font-semibold underline underline-offset-4 transition-colors focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2"
                                >
                                    {page.props.auth?.user ? 'Dashboard' : 'Staff login'}
                                </Link>
                            </div>
                        </div>
                    </div>

                    {ticker.length >= 3 && (
                        <div
                            className="bg-forest-deep text-white"
                            onMouseEnter={() => setTickerInteractionPaused(true)}
                            onMouseLeave={() => setTickerInteractionPaused(false)}
                            onFocus={() => setTickerInteractionPaused(true)}
                            onBlur={(event) => {
                                if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                                    setTickerInteractionPaused(false);
                                }
                            }}
                        >
                            <div className="mx-auto flex max-w-7xl items-center px-4 sm:px-6 lg:px-8">
                                <span className="bg-brass text-forest-deep relative z-10 h-11 shrink-0 content-center px-3 font-sans text-xs font-bold uppercase">Latest</span>
                                <div className="ticker-viewport relative min-w-0 flex-1 overflow-hidden" aria-live="off">
                                    <div className={`ticker-track font-sans text-sm ${tickerPaused || tickerInteractionPaused ? 'ticker-paused' : ''}`}>
                                        {[...ticker, ...ticker].map((item, index) => (
                                            <Link
                                                key={`${item.href}-${index}`}
                                                href={item.href}
                                                className="mx-5 inline-flex shrink-0 items-center gap-2 whitespace-nowrap py-2"
                                                tabIndex={index >= ticker.length ? -1 : 0}
                                            >
                                                <span className="text-gold text-xs font-semibold uppercase">{item.label}</span>
                                                <span>{item.title}</span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setTickerPaused((paused) => !paused)}
                                    aria-label={tickerPaused ? 'Play news ticker' : 'Pause news ticker'}
                                    aria-pressed={tickerPaused}
                                    className="ml-1 flex size-11 shrink-0 items-center justify-center rounded-full text-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                >
                                    {tickerPaused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="relative mx-auto flex max-w-7xl justify-center px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
                        <Link href="/" className="text-forest group flex items-center gap-3">
                            <BrandMark
                                className={`h-10 w-auto shrink-0 transition-transform duration-300 group-hover:-rotate-3 sm:h-12 ${
                                    !logoAnimated ? 'logo-session-mark' : ''
                                }`}
                            />
                            <span className="flex flex-col items-start">
                                <span className="font-display text-3xl leading-none font-semibold tracking-tight sm:text-4xl">Los Sueños</span>
                                <span className="text-brass-text mt-1.5 font-sans text-[0.55rem] font-semibold tracking-[0.2em] uppercase sm:text-[0.62rem] sm:tracking-[0.27em]">
                                    Buscador De La Verdad
                                </span>
                            </span>
                        </Link>
                        <time
                            dateTime={new Date().toISOString()}
                            className="text-ink-soft absolute right-8 hidden self-end font-sans text-sm md:block"
                        >
                            {new Date().toLocaleDateString('en-PH', {
                                weekday: 'long',
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                                timeZone: 'Asia/Manila',
                            })}
                        </time>
                    </div>
                </header>

                <nav aria-label="Primary" className="border-paper-edge sticky top-0 z-30 border-b bg-white/95 backdrop-blur">
                    <div
                        aria-hidden="true"
                        className="scroll-progress bg-gold absolute inset-x-0 bottom-0 h-px"
                        style={{ '--scroll-progress': scrollProgress } as CSSProperties}
                    />
                    <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6 md:hidden lg:px-8">
                        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                            <SheetTrigger asChild>
                                <button
                                    type="button"
                                    aria-label="Open navigation menu"
                                    className="border-paper-edge text-forest hover:bg-paper focus-visible:ring-forest flex size-10 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:ring-2 focus-visible:outline-none"
                                >
                                    <Menu aria-hidden="true" className="size-5" />
                                </button>
                            </SheetTrigger>
                            <SheetContent
                                side="left"
                                className="guest-mobile-sheet border-paper-edge bg-paper text-ink flex w-[min(21rem,88vw)] flex-col gap-0 p-0"
                            >
                                <SheetHeader className="border-paper-edge border-b bg-white px-5 py-5 pr-14 text-left">
                                    <SheetTitle className="text-forest flex items-center gap-3 font-normal">
                                        <BrandMark className="h-9 w-auto shrink-0" />
                                        <span className="flex flex-col">
                                            <span className="font-display text-xl leading-none font-semibold">Los Sueños</span>
                                            <span className="text-brass-text mt-1 font-sans text-[0.53rem] font-semibold tracking-[0.16em] uppercase">
                                                Buscador De La Verdad
                                            </span>
                                        </span>
                                    </SheetTitle>
                                    <SheetDescription className="sr-only">Browse publication pages and editorial sections.</SheetDescription>
                                </SheetHeader>
                                <div className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-y-contain px-4 py-5">
                                    <div className="mb-4">
                                        <p className="text-ink-soft px-3 pb-2 font-sans text-[0.62rem] font-semibold tracking-[0.14em] uppercase">
                                            Publication
                                        </p>
                                        <ul className="space-y-1">
                                            {[
                                                { label: 'Home', href: '/' },
                                                { label: 'Events', href: '/events' },
                                                { label: 'Photo galleries', href: '/galleries' },
                                                { label: 'Issues', href: '/issues' },
                                                { label: 'Archives', href: '/archives' },
                                                { label: 'About', href: '/about' },
                                                { label: 'Contact', href: '/contact' },
                                            ].map((item) => (
                                                <li key={item.href}>
                                                    <SheetClose asChild>
                                                        <Link
                                                            href={item.href}
                                                            aria-current={currentPath === item.href ? 'page' : undefined}
                                                            className={`block rounded-lg px-3 py-2.5 font-sans text-sm transition-colors ${
                                                                currentPath === item.href
                                                                    ? 'bg-forest/10 text-forest font-semibold'
                                                                    : 'text-ink hover:text-forest hover:bg-white'
                                                            }`}
                                                        >
                                                            {item.label}
                                                        </Link>
                                                    </SheetClose>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="border-paper-edge border-t pt-4">
                                        <p className="text-ink-soft px-3 pb-2 font-sans text-[0.62rem] font-semibold tracking-[0.14em] uppercase">
                                            Sections
                                        </p>
                                        {nav.length === 0 ? (
                                            <p className="text-ink-soft px-3 py-2 text-sm">No sections yet.</p>
                                        ) : (
                                            <ul className="space-y-1">
                                                {nav.map((category) => {
                                                    const href = `/${category.slug}`;
                                                    const isActive = currentPath === href || currentPath.startsWith(`${href}/`);

                                                    return (
                                                        <li key={category.slug}>
                                                            <SheetClose asChild>
                                                                <Link
                                                                    href={href}
                                                                    aria-current={currentPath === href ? 'page' : undefined}
                                                                    className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 font-sans text-sm transition-colors ${
                                                                        isActive
                                                                            ? 'bg-forest/10 text-forest font-semibold'
                                                                            : 'text-ink hover:text-forest hover:bg-white'
                                                                    }`}
                                                                >
                                                                    {category.name}
                                                                    {isActive && (
                                                                        <span aria-hidden="true" className="bg-forest size-1.5 rounded-full" />
                                                                    )}
                                                                </Link>
                                                            </SheetClose>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                                <div className="border-paper-edge border-t bg-white px-5 py-4">
                                    <p className="text-ink-soft font-sans text-xs">Kolehiyo ng Lungsod ng Dasmariñas</p>
                                    <SheetClose asChild>
                                        <Link
                                            href={page.props.auth?.user ? '/dashboard' : '/login'}
                                            className="text-forest focus-visible:outline-forest mt-2 inline-flex rounded-sm font-sans text-sm font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
                                        >
                                            {page.props.auth?.user ? 'Dashboard' : 'Staff login'}
                                        </Link>
                                    </SheetClose>
                                </div>
                            </SheetContent>
                        </Sheet>
                        {renderSearchForm('mobile-site-search', 'min-w-0 flex-1')}
                    </div>

                    <div className="mx-auto hidden max-w-7xl items-center gap-4 px-4 py-2 sm:px-6 md:flex lg:px-8">
                        <Link
                            href="/"
                            aria-label="Los Sueños home"
                            className={`text-forest flex shrink-0 items-center gap-2 overflow-hidden transition-[width,opacity,transform] duration-200 ${
                                showCompactNav ? 'w-36 translate-x-0 opacity-100' : 'w-0 -translate-x-2 opacity-0'
                            }`}
                            tabIndex={showCompactNav ? 0 : -1}
                        >
                            <BrandMark className="h-8 w-8" />
                            <span className="font-display whitespace-nowrap text-lg leading-none">Los Sueños</span>
                        </Link>
                        <ul className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
                            <li>
                                <Link href="/" aria-current={currentPath === '/' ? 'page' : undefined} className={navigationLinkClass('/')}>
                                    Home
                                </Link>
                            </li>
                            <li className="relative">
                                <details className="group">
                                    <summary
                                        aria-haspopup="menu"
                                        className={`focus-visible:outline-forest flex cursor-pointer list-none items-center gap-1 border-b-2 px-3 py-2.5 font-sans text-sm font-medium whitespace-nowrap transition-[border-color,color] focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden ${
                                            nav.some(
                                                (category) => currentPath === `/${category.slug}` || currentPath.startsWith(`/${category.slug}/`),
                                            )
                                                ? 'border-forest text-forest'
                                                : 'text-ink-soft hover:border-brass/60 hover:text-forest border-transparent'
                                        }`}
                                    >
                                        Sections
                                        <ChevronDown aria-hidden="true" className="size-3.5 transition-transform group-open:rotate-180" />
                                    </summary>
                                    <ul className="border-paper-edge absolute left-0 z-40 mt-2 max-h-[min(70vh,28rem)] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-lg border bg-white p-1.5 shadow-lg">
                                        {nav.length === 0 && <li className="text-ink-soft p-3">No sections yet.</li>}
                                        {nav.map((c) => (
                                            <li key={c.slug}>
                                                <Link
                                                    href={`/${c.slug}`}
                                                    aria-current={currentPath === `/${c.slug}` ? 'page' : undefined}
                                                    className={`block rounded-md px-3 py-2 text-sm transition-colors ${
                                                        currentPath === `/${c.slug}`
                                                            ? 'bg-paper-edge text-forest font-semibold'
                                                            : 'text-ink-soft hover:bg-paper-edge/70 hover:text-forest'
                                                    }`}
                                                >
                                                    {c.name}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </details>
                            </li>
                            <li>
                                <Link
                                    href="/events"
                                    aria-current={currentPath === '/events' ? 'page' : undefined}
                                    className={navigationLinkClass('/events')}
                                >
                                    Events
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/galleries"
                                    aria-current={currentPath === '/galleries' ? 'page' : undefined}
                                    className={navigationLinkClass('/galleries')}
                                >
                                    Photo galleries
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/issues"
                                    aria-current={currentPath === '/issues' ? 'page' : undefined}
                                    className={navigationLinkClass('/issues')}
                                >
                                    Issues
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/archives"
                                    aria-current={currentPath === '/archives' ? 'page' : undefined}
                                    className={navigationLinkClass('/archives')}
                                >
                                    Archives
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/about"
                                    aria-current={currentPath === '/about' ? 'page' : undefined}
                                    className={navigationLinkClass('/about')}
                                >
                                    About
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/contact"
                                    aria-current={currentPath === '/contact' ? 'page' : undefined}
                                    className={navigationLinkClass('/contact')}
                                >
                                    Contact
                                </Link>
                            </li>
                        </ul>
                        {renderSearchForm('site-search', 'w-64 shrink-0')}
                    </div>
                </nav>

                <main id="main" className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-24 lg:px-8">
                    {children}
                </main>

                <div
                    className="fixed right-4 z-40 flex flex-col items-end gap-3 sm:right-6"
                    style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
                >
                    {showBackToTop && (
                        <button
                            type="button"
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            aria-label="Back to top"
                            className="bg-forest focus-visible:outline-forest relative flex size-12 items-center justify-center rounded-full text-white shadow-lg transition-[transform,opacity] hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                        >
                            <svg aria-hidden="true" viewBox="0 0 48 48" className="absolute inset-0 size-12 -rotate-90">
                                <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                                <circle
                                    cx="24"
                                    cy="24"
                                    r="22"
                                    fill="none"
                                    stroke="#e3b95a"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeDasharray="138.23"
                                    strokeDashoffset={138.23 * (1 - scrollProgress)}
                                />
                            </svg>
                            <ArrowUp aria-hidden="true" className="size-5" />
                        </button>
                    )}
                    {assistant && <AssistantWidget />}
                </div>

                <footer className="bg-forest-deep mt-12 text-white">
                    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
                        <div>
                            <Link href="/" className="flex items-center gap-3">
                                <BrandMark className="h-12 w-auto" />
                                <span className="flex flex-col">
                                    <span className="font-display text-2xl leading-none">Los Sueños</span>
                                </span>
                            </Link>
                            <p className="mt-5 max-w-md font-serif text-sm leading-6 text-white/80">Independent student reporting for truth, service, and the Los Sueños community.</p>
                        </div>
                        <nav aria-label="Publication links">
                            <p className="font-sans text-xs font-semibold tracking-[0.16em] text-white/75 uppercase">Publication</p>
                            <ul className="mt-4 grid gap-x-5 gap-y-3 font-sans text-sm sm:grid-cols-2 md:grid-cols-1">
                                <li><Link href="/" className="text-white/85 hover:text-white">Home</Link></li>
                                <li><Link href="/about" className="text-white/85 hover:text-white">About</Link></li>
                                <li><Link href="/contact" className="text-white/85 hover:text-white">Contact</Link></li>
                                <li><Link href="/events" className="text-white/85 hover:text-white">Events</Link></li>
                                <li><Link href="/issues" className="text-white/85 hover:text-white">Issues</Link></li>
                                <li><Link href="/archives" className="text-white/85 hover:text-white">Archives</Link></li>
                                <li><Link href="/galleries" className="text-white/85 hover:text-white">Photo galleries</Link></li>
                            </ul>
                        </nav>
                        <nav aria-label="Section links">
                            <p className="font-sans text-xs font-semibold tracking-[0.16em] text-white/75 uppercase">Sections</p>
                            <ul className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 font-sans text-sm">
                                {nav.map((category) => (
                                    <li key={category.slug}>
                                        <Link href={`/${category.slug}`} className="text-white/85 hover:text-white">{category.name}</Link>
                                    </li>
                                ))}
                                {nav.length === 0 && <li><Link href="/archives" className="text-white/85 hover:text-white">Archives</Link></li>}
                            </ul>
                        </nav>
                        <div className="space-y-8">
                            <div>
                                <p className="font-sans text-xs font-semibold tracking-[0.16em] text-white/75 uppercase">Follow</p>
                                <ul className="mt-4 grid gap-3 font-sans text-sm">
                                    <li><a href="https://www.facebook.com/" target="_blank" rel="noreferrer" className="text-white/85 hover:text-white">Facebook</a></li>
                                    <li><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="text-white/85 hover:text-white">Instagram</a></li>
                                    <li><a href="https://www.youtube.com/" target="_blank" rel="noreferrer" className="text-white/85 hover:text-white">YouTube</a></li>
                                </ul>
                            </div>
                            <div>
                                <p className="font-sans text-xs font-semibold tracking-[0.16em] text-white/75 uppercase">Latest issue</p>
                                <p className="mt-4 max-w-xs font-serif text-sm leading-6 text-white/80">
                                    Explore the newest reporting, opinion, features, and photography.
                                </p>
                                <Link
                                    href="/issues"
                                    className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md border border-white/25 px-4 font-sans text-sm font-semibold text-white transition-[background-color,border-color] hover:border-white/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                >
                                    Browse recent issues
                                    <ArrowUp aria-hidden="true" className="size-4 rotate-90" />
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className="border-t border-white/10">
                        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-5 text-center font-sans text-sm text-white/75 sm:px-6 md:grid-cols-[1fr_auto_1fr] md:items-center md:text-left lg:px-8">
                            <p>© {new Date().getFullYear()} Los Sueños</p>
                            <nav aria-label="Legal" className="justify-self-center">
                                <ul className="flex justify-center gap-6">
                                    <li>
                                        <FooterLegalDialog documentType="terms" />
                                    </li>
                                    <li>
                                        <FooterLegalDialog documentType="privacy" />
                                    </li>
                                </ul>
                            </nav>
                            <p className="md:justify-self-end md:text-right">Kolehiyo ng Lungsod ng Dasmariñas</p>
                        </div>
                    </div>
                </footer>
            </div>
            {homeTransition && (
                <div
                    className={`bg-paper dark:bg-bg fixed inset-0 z-[100] grid place-items-center overflow-hidden transition-opacity duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
                        showTransitionOverlay ? 'opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                >
                    <div className={`absolute -top-32 -right-32 size-96 rounded-full blur-3xl ${isDark ? 'bg-brand-accent/5' : 'bg-forest/5'}`} />
                    <div className={`absolute -bottom-40 -left-24 size-[28rem] rounded-full blur-3xl ${isDark ? 'bg-gold/5' : 'bg-gold/10'}`} />
                    <div
                        className={`relative flex flex-col items-center px-6 text-center transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            showTransitionLogo ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-[0.97] opacity-0'
                        }`}
                        onTransitionEnd={(event) => {
                            if (event.target === event.currentTarget && event.propertyName === 'opacity' && !showTransitionLogo) {
                                completeGuestTransition();
                            }
                        }}
                    >
                        <div className="border-paper-edge dark:border-border shadow-card dark:bg-surface-1/80 relative mb-6 grid size-28 place-items-center rounded-full border bg-white/80">
                            <span aria-hidden="true" className="border-forest/10 dark:border-brand-accent/20 absolute inset-2 rounded-full border" />
                            <BrandMark className="text-forest dark:text-brand-accent relative h-14 w-auto" />
                        </div>
                        <span className="font-display text-ink dark:text-text text-4xl leading-none font-semibold tracking-tight sm:text-5xl">
                            Los Sueños
                        </span>
                        <span aria-hidden="true" className="bg-gold/70 mt-5 mb-4 h-px w-14" />
                        <span className="text-brass-text dark:text-gold font-sans text-xs font-semibold tracking-[0.28em] uppercase sm:text-sm">
                            Buscador De La Verdad
                        </span>
                    </div>
                </div>
            )}
        </>
    );
}

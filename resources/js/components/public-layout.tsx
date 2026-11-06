import AssistantWidget from '@/components/assistant-widget';
import BrandMark from '@/components/brand-mark';
import { type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { FormEventHandler, PropsWithChildren, useState } from 'react';

export type NavCategory = { name: string; slug: string };

export type Card = {
    title: string;
    subtitle: string | null;
    excerpt: string;
    category: { name: string; slug: string };
    author: string;
    published_at: string | null;
    minutes: number;
    url: string;
    image: { url: string; alt: string; caption: string | null; credit: string | null; width: number; height: number } | null;
};

export function formatDate(iso: string | null): string {
    return iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '';
}

export default function PublicLayout({ nav, children }: PropsWithChildren<{ nav: NavCategory[] }>) {
    const [q, setQ] = useState('');
    const page = usePage<SharedData>();
    const { assistant } = page.props;
    const currentPath = page.url.split('?')[0];

    const navigationLinkClass = (href: string) =>
        `block rounded-full px-3 py-2 whitespace-nowrap transition-colors ${
            currentPath === href ? 'bg-paper-edge text-forest font-semibold' : 'text-ink-soft hover:bg-paper-edge hover:text-forest'
        }`;

    const search: FormEventHandler = (e) => {
        e.preventDefault();
        router.get('/search', { q });
    };

    return (
        <div className="bg-paper text-ink selection:bg-forest/15 min-h-screen font-serif">
            <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
                Skip to content
            </a>

            <header className="border-paper-edge border-b">
                <div className="bg-forest text-white">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-[0.65rem] tracking-[0.14em] uppercase sm:text-xs">
                        <span className="truncate">Kolehiyo ng Lungsod ng Dasmariñas</span>
                        <Link href="/login" className="shrink-0 text-white/85 underline-offset-4 transition hover:text-white hover:underline">
                            Staff login
                        </Link>
                    </div>
                </div>

                <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-5 sm:py-7">
                    <Link href="/" className="text-forest group flex items-center gap-3 sm:gap-5">
                        <BrandMark className="h-11 w-auto transition-transform duration-300 group-hover:-rotate-6 sm:h-14" />
                        <span className="flex flex-col">
                            <span className="font-display text-4xl leading-none font-semibold tracking-tight sm:text-5xl">Los Sueños</span>
                            <span className="text-brass-text mt-2 text-[0.62rem] tracking-[0.22em] uppercase sm:text-xs sm:tracking-[0.32em]">
                                Buscador De La Verdad
                            </span>
                        </span>
                    </Link>
                </div>
            </header>

            <nav
                aria-label="Primary"
                className="border-paper-edge bg-paper/95 sticky top-0 z-30 border-y shadow-[0_8px_24px_-24px_rgba(20,30,20,0.65)] backdrop-blur-md"
            >
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 text-sm lg:flex-row lg:items-center lg:justify-between">
                    <ul className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
                        <li>
                            <Link href="/" aria-current={currentPath === '/' ? 'page' : undefined} className={navigationLinkClass('/')}>
                                Home
                            </Link>
                        </li>
                        <li className="relative">
                            <details className="group">
                                <summary className="hover:bg-paper-edge hover:text-forest cursor-pointer list-none rounded-full px-3 py-2 whitespace-nowrap transition-colors [&::-webkit-details-marker]:hidden">
                                    Sections{' '}
                                    <span aria-hidden="true" className="ml-1 text-[0.65rem]">
                                        ▾
                                    </span>
                                </summary>
                                <ul className="bg-paper border-paper-edge absolute left-0 z-40 mt-2 w-64 overflow-hidden rounded-xl border p-1.5 shadow-xl">
                                    {nav.length === 0 && <li className="text-ink-soft p-3">No sections yet.</li>}
                                    {nav.map((c) => (
                                        <li key={c.slug}>
                                            <Link
                                                href={`/${c.slug}`}
                                                aria-current={currentPath === `/${c.slug}` ? 'page' : undefined}
                                                className={`block rounded-lg px-3 py-2 transition-colors ${
                                                    currentPath === `/${c.slug}`
                                                        ? 'bg-paper-edge text-forest font-semibold'
                                                        : 'hover:bg-paper-edge hover:text-forest'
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
                                Photos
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
                    <form onSubmit={search} role="search" className="flex shrink-0 sm:max-w-md lg:w-72">
                        <label htmlFor="site-search" className="sr-only">
                            Search stories
                        </label>
                        <input
                            id="site-search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search stories"
                            className="border-paper-edge focus:border-forest focus:ring-forest/10 min-w-0 flex-1 rounded-l-full border bg-white px-4 py-2 text-sm transition outline-none focus:ring-2"
                        />
                        <button
                            type="submit"
                            className="bg-forest hover:bg-forest-deep rounded-r-full px-4 py-2 font-sans text-xs font-semibold tracking-wide text-white transition-colors"
                        >
                            Search
                        </button>
                    </form>
                </div>
            </nav>

            <main id="main" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
                {children}
            </main>

            {assistant && <AssistantWidget />}

            <footer className="bg-forest mt-16 text-white">
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <div>
                        <p className="font-display text-lg">Los Sueños</p>
                        <p className="mt-1 text-white/70">Buscador De La Verdad · Kolehiyo ng Lungsod ng Dasmariñas</p>
                    </div>
                    <p className="text-white/70">© {new Date().getFullYear()} Official student publication</p>
                </div>
            </footer>
        </div>
    );
}

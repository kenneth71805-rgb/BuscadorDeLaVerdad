import BrandMark from '@/components/brand-mark';
import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Link } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    title?: string;
    description?: string;
}

export default function AuthSplitLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <main className="auth-page text-ink flex min-h-[100dvh] flex-col">
            <div aria-hidden="true" className="bg-forest h-1 shrink-0" />

            <div className="auth-shell mx-auto flex w-full max-w-[64rem] flex-1 flex-col px-4 sm:px-8">
                <nav aria-label="Institution" className="border-paper-edge/80 bg-paper/70 border-b">
                    <div className="flex min-h-14 items-center justify-between gap-3 font-sans text-sm tracking-wide">
                        <span className="text-ink-soft truncate">Kolehiyo ng Lungsod ng Dasmariñas</span>
                        <div className="flex shrink-0 items-center gap-2">
                            <AppearanceToggleDropdown />
                            <Link
                                href="/login"
                                aria-current="page"
                                className="text-forest decoration-paper-edge hover:decoration-forest font-semibold underline underline-offset-4"
                            >
                                Staff login
                            </Link>
                        </div>
                    </div>
                </nav>

                <div className="auth-content flex flex-1 items-center justify-center py-6 sm:py-10">
                    <section aria-labelledby="auth-title" className="auth-card-enter w-full">
                        <div className="auth-card border-paper-edge grid overflow-hidden rounded-xl border shadow-[0_24px_64px_-38px_rgba(20,30,20,0.7)] md:grid-cols-[0.88fr_1.12fr]">
                            <div aria-hidden="true" className="bg-forest absolute left-0 right-0 h-1" />

                            <aside className="auth-brand-panel relative flex min-h-56 flex-col items-center justify-center px-8 py-10 text-center md:min-h-[620px]">
                                <div aria-hidden="true" className="auth-brand-rule absolute inset-x-10 top-10 h-px" />
                                <Link href={route('home')} aria-label="Los Sueños home" className="group flex flex-col items-center">
                                    <BrandMark className="auth-brand-mark h-36 w-auto md:h-52" />
                                    <span className="font-display mt-5 text-3xl leading-none font-semibold md:text-4xl">Los Sueños</span>
                                    <span className="mt-3 font-sans text-[0.65rem] font-semibold tracking-[0.18em] uppercase">
                                        Buscador De La Verdad
                                    </span>
                                </Link>
                                <p className="mt-8 max-w-[18rem] font-serif text-sm leading-6 md:text-base">
                                    The official student publication of Kolehiyo ng Lungsod ng Dasmariñas.
                                </p>
                                <p className="mt-6 flex items-center gap-2 font-sans text-xs font-semibold tracking-[0.14em] uppercase">
                                    <span aria-hidden="true" className="bg-brass size-1.5 rounded-full" />
                                    Staff portal
                                </p>
                            </aside>

                            <div className="auth-form-panel px-6 py-8 sm:px-10 sm:py-10 md:px-12 md:py-12">
                                <div className="border-paper-edge border-b pb-6">
                                    <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">
                                        Newsroom access
                                    </p>
                                    <h1 id="auth-title" className="font-display text-ink mt-3 text-3xl leading-tight font-semibold sm:text-[2.1rem]">
                                        {title}
                                    </h1>
                                    <p className="text-ink-soft mt-2 font-serif text-base leading-6">{description}</p>
                                </div>

                                <div className="pt-6">{children}</div>
                            </div>
                        </div>

                        <p className="text-ink-soft mt-5 text-center font-sans text-xs">For authorized Los Sueños newsroom staff.</p>
                    </section>
                </div>

                <footer className="border-paper-edge text-ink-soft flex flex-col gap-2 border-t py-4 font-sans text-xs sm:flex-row sm:items-center sm:justify-between">
                    <p>Official student publication · Kolehiyo ng Lungsod ng Dasmariñas</p>
                    <nav aria-label="Legal" className="flex gap-4">
                        <Link href="/privacy-policy" className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--auth-focus)]">
                            Privacy
                        </Link>
                        <Link href="/terms-of-use" className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--auth-focus)]">
                            Terms
                        </Link>
                    </nav>
                </footer>
            </div>
        </main>
    );
}

import BrandMark from '@/components/brand-mark';
import { Link } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    title?: string;
    description?: string;
}

export default function AuthSplitLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <main className="bg-paper text-ink flex min-h-svh flex-col">
            <div aria-hidden="true" className="bg-forest h-1 shrink-0" />

            <div className="mx-auto flex w-full max-w-[32rem] flex-1 flex-col px-5 sm:px-8">
                <header className="border-paper-edge flex items-center justify-between border-b py-6 sm:py-7">
                    <Link href={route('home')} className="text-forest group flex w-fit items-center gap-3">
                        <span className="bg-forest flex size-10 shrink-0 items-center justify-center rounded-md text-white">
                            <BrandMark className="h-7 w-auto" />
                        </span>
                        <span className="flex flex-col">
                            <span className="font-display text-xl leading-none font-semibold sm:text-2xl">Los Sueños</span>
                            <span className="text-brass-text mt-1.5 font-sans text-[0.55rem] font-semibold tracking-[0.18em] uppercase">
                                Buscador De La Verdad
                            </span>
                        </span>
                    </Link>

                    <p className="text-ink-soft flex items-center gap-2 font-sans text-[0.65rem] font-semibold tracking-[0.14em] uppercase">
                        <span aria-hidden="true" className="bg-brass size-1.5 rounded-full" />
                        Staff portal
                    </p>
                </header>

                <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
                    <section aria-labelledby="auth-title" className="w-full max-w-[28rem]">
                        <div className="border-paper-edge overflow-hidden rounded-lg border bg-white shadow-[0_18px_48px_-42px_rgba(20,30,20,0.55)]">
                            <div aria-hidden="true" className="bg-forest h-1" />
                            <div className="px-6 py-7 sm:px-9 sm:py-9">
                                <div className="border-paper-edge border-b pb-6">
                                    <p className="text-brass-text font-sans text-[0.65rem] font-semibold tracking-[0.16em] uppercase">
                                        Newsroom access
                                    </p>
                                    <h1 id="auth-title" className="font-display text-ink mt-3 text-3xl leading-tight font-semibold sm:text-[2.1rem]">
                                        {title}
                                    </h1>
                                    <p className="text-ink-soft mt-2 font-serif text-sm leading-6">{description}</p>
                                </div>

                                <div className="pt-6">{children}</div>
                            </div>
                        </div>

                        <p className="text-ink-soft mt-5 text-center font-sans text-xs">For authorized Los Sueños newsroom staff.</p>
                    </section>
                </div>

                <footer className="border-paper-edge text-ink-soft flex flex-col gap-2 border-t py-4 font-sans text-[0.68rem] sm:flex-row sm:items-center sm:justify-between">
                    <p>Official student publication · Kolehiyo ng Lungsod ng Dasmariñas</p>
                    <p className="tracking-wide">Staff sign-in</p>
                </footer>
            </div>
        </main>
    );
}

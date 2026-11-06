import BrandMark from '@/components/brand-mark';
import { Link } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="bg-background relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,color-mix(in_srgb,var(--color-forest)_9%,transparent),transparent_38rem)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(110,196,146,0.13),transparent_38rem)]"
            />
            <Link
                href={route('home')}
                className="text-forest dark:text-primary absolute top-6 left-6 flex items-center gap-2 font-sans text-sm font-semibold sm:top-8 sm:left-8"
            >
                <BrandMark className="h-7 w-auto" />
                <span>Los Sueños</span>
            </Link>
            <div className="relative w-full max-w-md">
                <div className="border-border/80 bg-card rounded-2xl border p-6 shadow-[0_24px_70px_-44px_rgba(22,72,44,0.3)] sm:p-9 dark:border-white/15 dark:bg-[hsl(150_12%_14%)] dark:shadow-[0_28px_90px_-40px_rgba(0,0,0,0.9)]">
                    <div className="flex flex-col gap-7">
                        <div className="flex flex-col items-center gap-3 text-center">
                            <Link
                                href={route('home')}
                                className="bg-forest/8 text-forest dark:bg-primary dark:text-primary-foreground flex size-12 items-center justify-center rounded-2xl shadow-sm"
                            >
                                <BrandMark className="h-7 w-auto" />
                                <span className="sr-only">{title}</span>
                            </Link>

                            <div className="space-y-2 text-center">
                                <h1 className="font-display text-2xl font-semibold tracking-tight">{title}</h1>
                                <p className="text-muted-foreground mx-auto max-w-xs text-sm leading-relaxed">{description}</p>
                            </div>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
            <p className="text-muted-foreground relative mt-6 text-center font-sans text-xs">Official newsroom · Kolehiyo ng Lungsod ng Dasmariñas</p>
        </div>
    );
}

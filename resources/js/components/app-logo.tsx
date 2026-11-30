import BrandMark from './brand-mark';

export default function AppLogo() {
    return (
        <>
            <div className="bg-primary text-primary-foreground flex aspect-square size-9 items-center justify-center rounded-lg shadow-sm">
                <BrandMark className="h-6 w-auto" />
            </div>
            <div className="ml-1 grid flex-1 text-left">
                <span className="font-display truncate text-[0.95rem] leading-tight font-semibold">Los Sueños</span>
                <span className="text-sidebar-foreground/65 truncate text-[0.55rem] tracking-[0.1em] uppercase">Buscador de la verdad</span>
            </div>
        </>
    );
}

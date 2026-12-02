import BrandMark from './brand-mark';

export default function AppLogo() {
    return (
        <>
            <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-10 items-center justify-center rounded-xl shadow-sm">
                <BrandMark className="h-6 w-auto" />
            </div>
            <div className="ml-1 grid flex-1 text-left">
                <span className="font-display truncate text-base leading-tight font-semibold">Los Sueños</span>
                <span className="text-sidebar-foreground/65 truncate text-[0.58rem] tracking-[0.12em] uppercase">Buscador de la verdad</span>
            </div>
        </>
    );
}

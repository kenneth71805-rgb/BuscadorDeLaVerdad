import BrandMark from './brand-mark';

export default function AppLogo() {
    return (
        <>
            <div className="bg-forest flex aspect-square size-9 items-center justify-center rounded-lg text-white shadow-sm">
                <BrandMark className="h-6 w-auto" />
            </div>
            <div className="ml-1 grid flex-1 text-left">
                <span className="font-display truncate text-[0.95rem] leading-tight font-semibold">Los Sueños</span>
                <span className="text-muted-foreground truncate text-[0.62rem] tracking-[0.12em] uppercase">Newsroom</span>
            </div>
        </>
    );
}

import { CSSProperties, PropsWithChildren, useEffect, useRef, useState } from 'react';

type RevealProps = PropsWithChildren<{
    className?: string;
    delay?: number;
    as?: 'div' | 'section' | 'article';
}>;

export default function Reveal({ children, className = '', delay = 0, as: Element = 'div' }: RevealProps) {
    const ref = useRef<HTMLElement | null>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.15, rootMargin: '0px 0px -10% 0px' },
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return (
        <Element
            ref={ref as never}
            className={`reveal ${visible ? 'reveal-visible' : ''} ${className}`}
            style={{ '--reveal-delay': `${Math.min(delay, 400)}ms` } as CSSProperties}
        >
            {children}
        </Element>
    );
}

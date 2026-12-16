import * as React from 'react';

interface AppContentProps extends React.ComponentProps<'main'> {
    variant?: 'header' | 'sidebar';
}

export function AppContent({ variant = 'header', children, className, ...props }: AppContentProps) {
    if (variant === 'sidebar') {
        return (
            <main className={`workspace-content min-w-0 flex-1 ${className ?? ''}`} {...props}>
                {children}
            </main>
        );
    }

    return (
        <main className={`mx-auto flex h-full w-full max-w-7xl flex-1 flex-col gap-4 rounded-xl ${className ?? ''}`} {...props}>
            {children}
        </main>
    );
}

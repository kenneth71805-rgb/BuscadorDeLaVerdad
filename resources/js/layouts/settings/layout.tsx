import { cn } from '@/lib/utils';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import { Link } from '@inertiajs/react';
import { Settings2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { SettingsSectionId } from '@/pages/settings/types';

const sidebarNavItems: { title: string; url: string; id: SettingsSectionId }[] = [
    {
        title: 'Profile',
        url: '/settings/profile',
        id: 'profile',
    },
    {
        title: 'Password',
        url: '/settings/password',
        id: 'password',
    },
    {
        title: 'Security',
        url: '/settings/security',
        id: 'security',
    },
    {
        title: 'Appearance',
        url: '/settings/appearance',
        id: 'appearance',
    },
];

export default function SettingsLayout({ children, activeSection }: { children: ReactNode; activeSection: SettingsSectionId }) {
    return (
        <div className="space-y-6 p-4 sm:p-6">
            <WorkspacePageHeading
                eyebrow="Account"
                title="Settings"
                description="Manage your profile and account settings."
                icon={Settings2}
                compact
            />

            <div className="flex min-w-0 flex-col gap-6 lg:flex-row lg:gap-10">
                <aside className="w-full min-w-0 lg:w-48 lg:shrink-0">
                    <nav
                        aria-label="Settings sections"
                        className="flex min-w-0 gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
                    >
                        {sidebarNavItems.map((item) => (
                            <Link
                                key={item.url}
                                href={item.url}
                                prefetch
                                aria-current={activeSection === item.id ? 'page' : undefined}
                                className={cn(
                                    'focus-visible:ring-ring inline-flex min-h-11 shrink-0 items-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-hidden motion-reduce:transition-none lg:w-full',
                                    activeSection === item.id
                                        ? 'bg-secondary text-secondary-foreground'
                                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                                )}
                            >
                                {item.title}
                            </Link>
                        ))}
                    </nav>
                </aside>

                <div className="min-w-0 w-full max-w-[42rem] flex-1">{children}</div>
            </div>
        </div>
    );
}

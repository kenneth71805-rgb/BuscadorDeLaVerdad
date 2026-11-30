import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavGroup } from '@/types';
import { Link, usePage } from '@inertiajs/react';

export function NavMain({ groups = [] }: { groups: NavGroup[] }) {
    const page = usePage();
    const currentPath = page.url.split('?')[0];

    return (
        <>
            {groups.map((group) => (
                <SidebarGroup key={group.title} className="px-3 py-1">
                    <SidebarGroupLabel className="px-3 text-[0.65rem] font-semibold tracking-[0.16em] uppercase">{group.title}</SidebarGroupLabel>
                    <SidebarMenu>
                        {group.items.map((item) => {
                            const isActive = currentPath === item.url || (item.url !== '/admin' && currentPath.startsWith(`${item.url}/`));

                            return (
                                <SidebarMenuItem key={item.url}>
                                    <SidebarMenuButton asChild isActive={isActive} className="h-10 rounded-lg px-3">
                                        <Link href={item.url} prefetch aria-current={isActive ? 'page' : undefined}>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </>
    );
}

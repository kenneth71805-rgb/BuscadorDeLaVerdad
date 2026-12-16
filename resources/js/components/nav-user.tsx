import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { type User } from '@/types';
import { ChevronsUpDown } from 'lucide-react';

export function NavUser({ user }: { user: User }) {
    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    className="border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-sidebar-ring data-[state=open]:bg-sidebar-accent flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border px-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                    <UserInfo user={user} />
                    <ChevronsUpDown aria-hidden="true" className="ml-auto size-4 shrink-0" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64 rounded-xl" align="start" side="top">
                <UserMenuContent user={user} />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

import { Button } from '@/components/ui/button';
import { router } from '@inertiajs/react';
import { useState } from 'react';

type Props = {
    href: string;
    archived: boolean;
    noun: string;
    archiveLabel?: string;
    restoreLabel?: string;
    confirmMessage?: string;
};

export default function ArchiveAction({ href, archived, noun, archiveLabel = 'Archive', restoreLabel = 'Restore', confirmMessage }: Props) {
    const [processing, setProcessing] = useState(false);

    const updateArchiveState = () => {
        if (processing) {
            return;
        }
        if (!archived && !window.confirm(confirmMessage ?? `Archive this ${noun}? You can restore it later.`)) {
            return;
        }

        setProcessing(true);
        router.patch(
            href,
            { archived: !archived },
            {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
            },
        );
    };

    return (
        <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label={`${archived ? restoreLabel : archiveLabel} ${noun}`}
            disabled={processing}
            onClick={updateArchiveState}
        >
            {archived ? restoreLabel : archiveLabel}
        </Button>
    );
}

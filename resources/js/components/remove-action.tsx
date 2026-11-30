import { Button } from '@/components/ui/button';
import { router } from '@inertiajs/react';
import { useState } from 'react';

type Props = {
    href: string;
    noun: string;
    disabled?: boolean;
    disabledReason?: string;
};

export default function RemoveAction({ href, noun, disabled = false, disabledReason }: Props) {
    const [processing, setProcessing] = useState(false);

    const remove = () => {
        if (processing || disabled || !window.confirm(`Permanently remove this ${noun}? This cannot be undone.`)) {
            return;
        }

        setProcessing(true);
        router.delete(href, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <Button
            type="button"
            size="sm"
            variant="destructive"
            aria-label={`Remove ${noun}`}
            title={disabled ? disabledReason : undefined}
            disabled={processing || disabled}
            onClick={remove}
        >
            Remove
        </Button>
    );
}
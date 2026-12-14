import { useEffect, useRef, useState } from 'react';

export function useCopyToClipboard(resetAfter = 1500) {
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => () => {
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    }, []);

    const copy = async (text: string) => {
        setError(false);
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            if (timerRef.current !== null) window.clearTimeout(timerRef.current);
            timerRef.current = window.setTimeout(() => setCopied(false), resetAfter);
        } catch {
            setCopied(false);
            setError(true);
        }
    };

    return { copy, copied, error };
}

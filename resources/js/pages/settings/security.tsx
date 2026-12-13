import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, Copy, LoaderCircle, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEventHandler } from 'react';

import {
    PasswordInput,
    SettingsErrorSummary,
    SettingsField,
    SettingsSection,
    SettingsSubmitButton,
} from './components';
import type { TwoFactorState } from './types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Settings', href: '/settings/profile' },
    { title: 'Security', href: '/settings/security' },
];

type Props = {
    enabled: boolean;
    pending_secret: string | null;
    status?: string;
};

export default function Security({ enabled, pending_secret, status }: Props) {
    const state: TwoFactorState = enabled ? 'on' : pending_secret ? 'setting-up' : 'off';
    const setup = useForm({ password: '' });
    const {
        data: confirmData,
        setData: setConfirmData,
        post: postConfirmation,
        errors: confirmErrors,
        processing: confirmProcessing,
        reset: resetConfirmation,
        clearErrors: clearConfirmationErrors,
    } = useForm({ code: '' });
    const disable = useForm({ password: '', code: '' });
    const [disableDialogOpen, setDisableDialogOpen] = useState(false);
    const [copyMessage, setCopyMessage] = useState<string | null>(null);
    const setupErrorSummaryRef = useRef<HTMLDivElement>(null);
    const confirmErrorSummaryRef = useRef<HTMLDivElement>(null);
    const disableErrorSummaryRef = useRef<HTMLDivElement>(null);
    const disablePasswordRef = useRef<HTMLInputElement>(null);
    const autoSubmittedCodeRef = useRef<string | null>(null);

    const submitSetup: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        setup.post(route('security.setup'), {
            preserveScroll: true,
            onSuccess: () => setup.reset(),
            onError: () => window.requestAnimationFrame(() => setupErrorSummaryRef.current?.focus()),
        });
    };

    const submitConfirmation = useCallback(() => {
        if (confirmData.code.length !== 6 || confirmProcessing) {
            return;
        }

        autoSubmittedCodeRef.current = confirmData.code;
        postConfirmation(route('security.enable'), {
            preserveScroll: true,
            onSuccess: () => resetConfirmation(),
            onError: () => window.requestAnimationFrame(() => confirmErrorSummaryRef.current?.focus()),
        });
    }, [confirmData.code, confirmProcessing, postConfirmation, resetConfirmation]);

    useEffect(() => {
        if (state !== 'setting-up' || confirmData.code.length !== 6 || confirmProcessing) {
            return;
        }

        if (autoSubmittedCodeRef.current === confirmData.code) {
            return;
        }

        submitConfirmation();
    }, [confirmData.code, confirmProcessing, state, submitConfirmation]);

    const confirmSetup: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        submitConfirmation();
    };

    const disableTwoFactor: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        disable.delete(route('security.disable'), {
            preserveScroll: true,
            onSuccess: () => {
                setDisableDialogOpen(false);
                disable.reset();
            },
            onError: () => window.requestAnimationFrame(() => disableErrorSummaryRef.current?.focus()),
            onFinish: () => disable.reset('password'),
        });
    };

    function closeDisableDialog() {
        setDisableDialogOpen(false);
        disable.reset();
        disable.clearErrors();
    }

    async function copySetupKey() {
        if (!pending_secret) {
            return;
        }

        try {
            await navigator.clipboard.writeText(pending_secret);
            setCopyMessage('Setup key copied.');
        } catch {
            setCopyMessage('Could not copy the setup key. Select and copy it manually.');
        }
    }

    const statusLabel = state === 'on' ? 'On' : 'Off';
    const StatusIcon = state === 'on' ? ShieldCheck : LockKeyhole;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Security settings" />
            <SettingsLayout activeSection="security">
                <SettingsSection
                    id="two-factor-settings"
                    title="Two-factor authentication"
                    description="A time-based code adds another check when you sign in."
                >
                    <div className="space-y-5">
                        <div className="space-y-2">
                            <span
                                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${
                                    state === 'on' ? 'bg-primary/10 text-primary' : 'bg-muted text-foreground'
                                }`}
                            >
                                <StatusIcon aria-hidden="true" className="size-4" />
                                Two-factor authentication is {statusLabel}
                            </span>
                            <p className="text-muted-foreground text-sm">
                                An authenticator code helps protect your account if someone learns your password.
                            </p>
                        </div>

                        {status && (
                            <p role="status" aria-live="polite" className="border-border bg-muted/50 rounded-lg border px-3 py-2 text-sm">
                                {status}
                            </p>
                        )}

                        {state === 'off' && (
                            <>
                                <SettingsErrorSummary
                                    summaryRef={setupErrorSummaryRef}
                                    errors={{ password: setup.errors.password }}
                                    title="Two-factor setup could not start."
                                />
                                <form onSubmit={submitSetup} className="space-y-5">
                                    <SettingsField
                                        id="setup-password"
                                        label="Confirm your password to continue"
                                        error={setup.errors.password}
                                    >
                                        {(fieldProps) => (
                                            <PasswordInput
                                                fieldProps={fieldProps}
                                                name="password"
                                                label="Current password"
                                                autoComplete="current-password"
                                                value={setup.data.password}
                                                onChange={(value) => setup.setData('password', value)}
                                            />
                                        )}
                                    </SettingsField>
                                    <SettingsSubmitButton label="Set up two-factor authentication" processing={setup.processing} />
                                </form>
                            </>
                        )}

                        {state === 'setting-up' && pending_secret && (
                            <div className="space-y-5">
                                <ol className="text-foreground list-inside list-decimal space-y-2 text-sm">
                                    <li>Open your authenticator app and add an account manually.</li>
                                    <li>Enter the setup key below, then enter the app&apos;s six-digit code.</li>
                                </ol>
                                <div className="border-border bg-muted/40 space-y-3 rounded-lg border p-4">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <p className="text-foreground text-sm font-medium">Authenticator setup key</p>
                                        <Button type="button" variant="outline" size="sm" onClick={copySetupKey}>
                                            <Copy aria-hidden="true" />
                                            Copy key
                                        </Button>
                                    </div>
                                    <code className="text-foreground block break-all font-mono text-sm font-semibold" aria-label="Authenticator setup key">
                                        {pending_secret}
                                    </code>
                                    <p className="text-muted-foreground text-sm">Keep this key private. It can be used to generate your codes.</p>
                                    {copyMessage && (
                                        <p role="status" aria-live="polite" className="text-muted-foreground text-sm">
                                            {copyMessage}
                                        </p>
                                    )}
                                </div>

                                <SettingsErrorSummary
                                    summaryRef={confirmErrorSummaryRef}
                                    errors={{ code: confirmErrors.code }}
                                    title="Two-factor setup could not be verified."
                                />
                                <form onSubmit={confirmSetup} className="space-y-5">
                                    <SettingsField
                                        id="setup-code"
                                        label="Six-digit authenticator code"
                                        helper="The form submits automatically when all six digits are entered."
                                        error={confirmErrors.code}
                                    >
                                        {(fieldProps) => (
                                            <Input
                                                {...fieldProps}
                                                name="code"
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete="one-time-code"
                                                pattern="[0-9]{6}"
                                                maxLength={6}
                                                value={confirmData.code}
                                                onChange={(event) => {
                                                    const code = event.target.value.replace(/\D/g, '').slice(0, 6);
                                                    autoSubmittedCodeRef.current = null;
                                                    clearConfirmationErrors('code');
                                                    setConfirmData('code', code);
                                                }}
                                                required
                                            />
                                        )}
                                    </SettingsField>
                                    <SettingsSubmitButton
                                        label="Verify and enable"
                                        processing={confirmProcessing}
                                        disabled={confirmData.code.length !== 6}
                                    />
                                </form>
                            </div>
                        )}

                        {state === 'on' && (
                            <div className="space-y-4">
                                <p className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
                                    <CheckCircle2 aria-hidden="true" className="size-4 text-primary" />
                                    Two-factor authentication is enabled for your account.
                                </p>
                                <Button type="button" variant="outline" onClick={() => setDisableDialogOpen(true)}>
                                    Disable two-factor authentication
                                </Button>
                            </div>
                        )}
                    </div>
                </SettingsSection>
            </SettingsLayout>

            <Dialog open={disableDialogOpen} onOpenChange={(open) => (open ? setDisableDialogOpen(true) : closeDisableDialog())}>
                <DialogContent
                    onOpenAutoFocus={(event) => {
                        event.preventDefault();
                        disablePasswordRef.current?.focus();
                    }}
                >
                    <DialogHeader>
                        <DialogTitle>Disable two-factor authentication?</DialogTitle>
                        <DialogDescription>
                            Authenticator codes will no longer be required when you sign in. Confirm your password and enter a current code to
                            continue.
                        </DialogDescription>
                    </DialogHeader>

                    <SettingsErrorSummary
                        summaryRef={disableErrorSummaryRef}
                        errors={{ password: disable.errors.password, code: disable.errors.code }}
                        title="Two-factor authentication could not be disabled."
                    />

                    <form onSubmit={disableTwoFactor} className="space-y-5">
                        <SettingsField id="disable-password" label="Current password" error={disable.errors.password}>
                            {(fieldProps) => (
                                <PasswordInput
                                    fieldProps={fieldProps}
                                    inputRef={disablePasswordRef}
                                    name="password"
                                    label="Current password"
                                    autoComplete="current-password"
                                    value={disable.data.password}
                                    onChange={(value) => disable.setData('password', value)}
                                />
                            )}
                        </SettingsField>
                        <SettingsField id="disable-code" label="Six-digit authenticator code" error={disable.errors.code}>
                            {(fieldProps) => (
                                <Input
                                    {...fieldProps}
                                    name="code"
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    pattern="[0-9]{6}"
                                    maxLength={6}
                                    value={disable.data.code}
                                    onChange={(event) => {
                                        disable.clearErrors('code');
                                        disable.setData('code', event.target.value.replace(/\D/g, '').slice(0, 6));
                                    }}
                                    required
                                />
                            )}
                        </SettingsField>
                        <DialogFooter>
                            <Button type="button" variant="ghost" disabled={disable.processing} onClick={closeDisableDialog}>
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={disable.processing || !disable.data.password || disable.data.code.length !== 6}
                            >
                                {disable.processing && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                                Disable two-factor authentication
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

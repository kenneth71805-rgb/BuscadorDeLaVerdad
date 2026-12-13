import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { useRef, useState, type FormEventHandler } from 'react';

import {
    PasswordInput,
    SettingsErrorSummary,
    SettingsField,
    SettingsSection,
} from '@/pages/settings/components';

export default function DeleteUser({
    userName,
    userEmail,
    blockedReason,
}: {
    userName: string;
    userEmail: string;
    blockedReason: string | null;
}) {
    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm({ password: '' });
    const [open, setOpen] = useState(false);
    const [typedConfirmation, setTypedConfirmation] = useState('');
    const [accountError, setAccountError] = useState<string | null>(null);
    const passwordInputRef = useRef<HTMLInputElement>(null);
    const errorSummaryRef = useRef<HTMLDivElement>(null);

    function closeDialog() {
        setOpen(false);
        reset();
        clearErrors();
        setTypedConfirmation('');
        setAccountError(null);
    }

    const deleteUser: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: closeDialog,
            onError: (serverErrors) => {
                setAccountError(serverErrors.account ?? null);
                window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
            },
            onFinish: () => reset(),
        });
    };

    const fieldErrors: Record<string, string | undefined> = {
        password: errors.password,
        account: accountError ?? undefined,
    };

    return (
        <>
            <SettingsSection
                id="danger-zone"
                title="Danger zone"
                description="Review the account and content impact before starting a permanent deletion."
            >
                <div className="border-border flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                        <h3 className="text-foreground text-sm font-semibold">Delete account</h3>
                        <p className="text-muted-foreground max-w-xl text-sm leading-5">
                            Deleting removes your login and section assignments. The current database blocks deletion while this account is linked
                            to article bylines, uploaded media, assignments, or correction requests; those records are not reassigned automatically.
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={Boolean(blockedReason)}
                        onClick={() => setOpen(true)}
                        className="shrink-0 border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                        Delete account
                    </Button>
                    {blockedReason && (
                        <p role="status" className="text-destructive text-sm sm:basis-full">
                            {blockedReason}
                        </p>
                    )}
                </div>
            </SettingsSection>

            <Dialog open={open} onOpenChange={(nextOpen) => (nextOpen ? setOpen(true) : closeDialog())}>
                <DialogContent
                    onOpenAutoFocus={(event) => {
                        event.preventDefault();
                        passwordInputRef.current?.focus();
                    }}
                >
                    <DialogHeader>
                        <DialogTitle>Delete {userName}&apos;s account?</DialogTitle>
                        <DialogDescription>
                            This ends your session and removes your account and direct section assignments. Existing bylines, media, assignments,
                            and correction requests are retained; the current database prevents deletion while those records still reference you.
                        </DialogDescription>
                    </DialogHeader>

                    <SettingsErrorSummary
                        summaryRef={errorSummaryRef}
                        errors={fieldErrors}
                        title="Your account could not be deleted."
                    />

                    <form onSubmit={deleteUser} className="space-y-5">
                        <SettingsField id="delete-password" label="Current password" error={errors.password}>
                            {(fieldProps) => (
                                <PasswordInput
                                    fieldProps={fieldProps}
                                    inputRef={passwordInputRef}
                                    name="password"
                                    label="Current password"
                                    autoComplete="current-password"
                                    value={data.password}
                                    onChange={(value) => setData('password', value)}
                                />
                            )}
                        </SettingsField>

                        <SettingsField id="delete-confirmation" label="Type DELETE to confirm">
                            {(fieldProps) => (
                                <Input
                                    {...fieldProps}
                                    name="delete_confirmation"
                                    type="text"
                                    autoComplete="off"
                                    autoCapitalize="characters"
                                    value={typedConfirmation}
                                    onChange={(event) => setTypedConfirmation(event.target.value)}
                                />
                            )}
                        </SettingsField>

                        <p className="text-muted-foreground text-xs">Account: {userEmail}</p>

                        <DialogFooter>
                            <Button type="button" variant="ghost" disabled={processing} onClick={closeDialog}>
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={processing || !data.password || typedConfirmation !== 'DELETE' || Boolean(blockedReason)}
                            >
                                {processing && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                                Delete account
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

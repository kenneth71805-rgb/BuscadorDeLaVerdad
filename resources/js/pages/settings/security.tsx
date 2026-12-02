import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Security settings', href: '/settings/security' }];

export default function Security({ enabled, pending_secret, status }: { enabled: boolean; pending_secret: string | null; status?: string }) {
    const setup = useForm({ password: '' });
    const confirm = useForm({ code: '' });
    const disable = useForm({ password: '', code: '' });

    const startSetup: FormEventHandler = (event) => {
        event.preventDefault();
        setup.post(route('security.setup'), { onSuccess: () => setup.reset() });
    };
    const confirmSetup: FormEventHandler = (event) => {
        event.preventDefault();
        confirm.post(route('security.enable'), { onSuccess: () => confirm.reset() });
    };
    const disableTwoFactor: FormEventHandler = (event) => {
        event.preventDefault();
        disable.delete(route('security.disable'), { onSuccess: () => disable.reset() });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Security settings" />
            <SettingsLayout>
                <div className="space-y-6">
                    <HeadingSmall
                        title="Two-factor authentication"
                        description="Add a time-based code from an authenticator app when staff sign in."
                    />
                    {status && (
                        <p role="status" className="rounded-md border px-3 py-2 text-sm">
                            {status}
                        </p>
                    )}
                    {enabled ? (
                        <div className="space-y-5">
                            <p className="text-sm text-green-700 dark:text-green-300">Two-factor authentication is enabled.</p>
                            <form onSubmit={disableTwoFactor} className="grid gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="disable-password">Current password</Label>
                                    <Input
                                        id="disable-password"
                                        type="password"
                                        autoComplete="current-password"
                                        value={disable.data.password}
                                        onChange={(event) => disable.setData('password', event.target.value)}
                                        required
                                    />
                                    <InputError message={disable.errors.password} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="disable-code">Authenticator code</Label>
                                    <Input
                                        id="disable-code"
                                        value={disable.data.code}
                                        onChange={(event) => disable.setData('code', event.target.value)}
                                        autoComplete="one-time-code"
                                        inputMode="numeric"
                                        maxLength={6}
                                        required
                                    />
                                    <InputError message={disable.errors.code} />
                                </div>
                                <Button type="submit" variant="destructive" disabled={disable.processing}>
                                    Disable two-factor authentication
                                </Button>
                            </form>
                        </div>
                    ) : pending_secret ? (
                        <div className="space-y-5">
                            <div className="rounded-md border p-4 text-sm">
                                <p>Add a time-based one-time password account in your authenticator app using this secret:</p>
                                <code className="mt-2 block font-mono font-semibold break-all" aria-label="Authenticator setup secret">
                                    {pending_secret}
                                </code>
                                <p className="text-muted-foreground mt-3">
                                    Keep this secret private. Enter the six-digit code from the app to finish setup.
                                </p>
                            </div>
                            <form onSubmit={confirmSetup} className="grid gap-2">
                                <Label htmlFor="setup-code">Authenticator code</Label>
                                <Input
                                    id="setup-code"
                                    value={confirm.data.code}
                                    onChange={(event) => confirm.setData('code', event.target.value)}
                                    autoComplete="one-time-code"
                                    inputMode="numeric"
                                    maxLength={6}
                                    required
                                />
                                <InputError message={confirm.errors.code} />
                                <Button type="submit" className="mt-2 w-fit" disabled={confirm.processing}>
                                    Verify and enable
                                </Button>
                            </form>
                        </div>
                    ) : (
                        <form onSubmit={startSetup} className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="setup-password">Current password</Label>
                                <Input
                                    id="setup-password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={setup.data.password}
                                    onChange={(event) => setup.setData('password', event.target.value)}
                                    required
                                />
                                <InputError message={setup.errors.password} />
                            </div>
                            <Button type="submit" className="w-fit" disabled={setup.processing}>
                                Set up two-factor authentication
                            </Button>
                        </form>
                    )}
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}

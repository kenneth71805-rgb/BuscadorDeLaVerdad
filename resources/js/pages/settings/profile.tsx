import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, CircleHelp } from 'lucide-react';
import { useEffect, useRef, type FormEventHandler } from 'react';

import DeleteUser from '@/components/delete-user';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { ProfileIdentity, SavedIndicator, SettingsErrorSummary, SettingsField, SettingsSection, SettingsSubmitButton } from './components';
import type { SettingsAccountDetails } from './types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Settings', href: '/settings/profile' },
    { title: 'Profile', href: '/settings/profile' },
];

type Props = {
    mustVerifyEmail: boolean;
    status?: string;
    accountDetails: SettingsAccountDetails;
    deleteAccountBlockedReason: string | null;
};

export default function Profile({ mustVerifyEmail, status, accountDetails, deleteAccountBlockedReason }: Props) {
    const { auth } = usePage<SharedData>().props;
    const { data, setData, patch, errors, processing, recentlySuccessful, isDirty, setDefaults } = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });
    const errorSummaryRef = useRef<HTMLDivElement>(null);
    const savedStatusRef = useRef<HTMLSpanElement>(null);
    const isDirtyRef = useRef(isDirty);
    const isSavingRef = useRef(false);

    isDirtyRef.current = isDirty;

    useEffect(() => {
        const removeBeforeListener = router.on('before', (event) => {
            if (!isDirtyRef.current || isSavingRef.current) {
                return;
            }

            if (!window.confirm('You have unsaved profile changes. Leave without saving?')) {
                event.preventDefault();
            }
        });
        const warnBeforeUnload = (event: BeforeUnloadEvent) => {
            if (!isDirtyRef.current) {
                return;
            }

            event.preventDefault();
            event.returnValue = '';
        };

        window.addEventListener('beforeunload', warnBeforeUnload);

        return () => {
            removeBeforeListener();
            window.removeEventListener('beforeunload', warnBeforeUnload);
        };
    }, []);

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        isSavingRef.current = true;

        patch(route('profile.update'), {
            preserveScroll: true,
            onSuccess: () => {
                setDefaults(data);
                window.requestAnimationFrame(() => savedStatusRef.current?.focus());
            },
            onError: () => {
                window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
            },
            onFinish: () => {
                isSavingRef.current = false;
            },
        });
    };

    const isEmailVerified = auth.user.email_verified_at !== null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profile settings" />
            <SettingsLayout activeSection="profile">
                <div className="space-y-7">
                    <SettingsSection
                        id="profile-information"
                        title="Profile information"
                        description="Update your name and email address."
                    >
                        <ProfileIdentity user={auth.user} accountDetails={accountDetails} />

                        <SettingsErrorSummary
                            summaryRef={errorSummaryRef}
                            errors={{ name: errors.name, email: errors.email }}
                            title="Your profile could not be saved."
                        />

                        <form onSubmit={submit} className="space-y-5">
                            <SettingsField id="name" label="Name" error={errors.name}>
                                {(fieldProps) => (
                                    <Input
                                        {...fieldProps}
                                        name="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(event) => setData('name', event.target.value)}
                                        required
                                        autoComplete="name"
                                    />
                                )}
                            </SettingsField>

                            <SettingsField
                                id="email"
                                label="Email address"
                                helper={mustVerifyEmail ? 'Changing this address requires verifying the new email.' : undefined}
                                error={errors.email}
                            >
                                {(fieldProps) => (
                                    <Input
                                        {...fieldProps}
                                        name="email"
                                        type="email"
                                        inputMode="email"
                                        value={data.email}
                                        onChange={(event) => setData('email', event.target.value)}
                                        required
                                        autoComplete="email"
                                    />
                                )}
                            </SettingsField>

                            {mustVerifyEmail && (
                                <div className="space-y-2">
                                    <Badge variant={isEmailVerified ? 'secondary' : 'outline'} className="gap-1.5">
                                        {isEmailVerified ? (
                                            <CheckCircle2 aria-hidden="true" className="size-3.5" />
                                        ) : (
                                            <CircleHelp aria-hidden="true" className="size-3.5" />
                                        )}
                                        {isEmailVerified ? 'Verified' : 'Not verified'}
                                    </Badge>
                                    {!isEmailVerified && (
                                        <p className="text-muted-foreground text-sm">
                                            <Link
                                                href={route('verification.send')}
                                                method="post"
                                                as="button"
                                                className="text-primary rounded underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                                            >
                                                Resend verification email
                                            </Link>
                                            {status === 'verification-link-sent' && (
                                                <span role="status" aria-live="polite" className="ml-2">
                                                    A new verification link has been sent.
                                                </span>
                                            )}
                                        </p>
                                    )}
                                </div>
                            )}

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <SettingsSubmitButton label="Save" processing={processing} disabled={!isDirty} />
                                <SavedIndicator show={recentlySuccessful} statusRef={savedStatusRef} />
                            </div>
                        </form>
                    </SettingsSection>

                    <DeleteUser
                        userName={auth.user.name}
                        userEmail={auth.user.email}
                        blockedReason={deleteAccountBlockedReason}
                    />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}

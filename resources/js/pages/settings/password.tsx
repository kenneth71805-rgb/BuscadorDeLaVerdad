import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { useRef, useState, type FormEventHandler } from 'react';

import {
    PasswordInput,
    SavedIndicator,
    SettingsErrorSummary,
    SettingsField,
    SettingsSection,
    SettingsSubmitButton,
} from './components';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Settings', href: '/settings/profile' },
    { title: 'Password', href: '/settings/password' },
];

export default function Password() {
    const { data, setData, errors, put, reset, processing, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const [confirmationTouched, setConfirmationTouched] = useState(false);
    const errorSummaryRef = useRef<HTMLDivElement>(null);
    const savedStatusRef = useRef<HTMLSpanElement>(null);

    const updatePassword: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setConfirmationTouched(false);
                window.requestAnimationFrame(() => savedStatusRef.current?.focus());
            },
            onError: () => {
                window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
            },
        });
    };

    const confirmationMismatch =
        confirmationTouched &&
        data.password_confirmation.length > 0 &&
        data.password_confirmation !== data.password;
    const passwordMatchError = confirmationMismatch ? 'Passwords do not match.' : undefined;
    const passwordMatchHelper =
        confirmationTouched && data.password_confirmation.length > 0 && !confirmationMismatch ? 'Passwords match.' : undefined;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Password settings" />
            <SettingsLayout activeSection="password">
                <SettingsSection
                    id="password-settings"
                    title="Update password"
                    description="Choose a password that is at least 8 characters long."
                >
                    <SettingsErrorSummary
                        summaryRef={errorSummaryRef}
                        errors={{
                            current_password: errors.current_password,
                            password: errors.password,
                            password_confirmation: errors.password_confirmation,
                        }}
                        title="Your password could not be updated."
                    />

                    <form onSubmit={updatePassword} className="space-y-5">
                        <SettingsField id="current_password" label="Current password" error={errors.current_password}>
                            {(fieldProps) => (
                                <PasswordInput
                                    fieldProps={fieldProps}
                                    name="current_password"
                                    label="Current password"
                                    autoComplete="current-password"
                                    value={data.current_password}
                                    onChange={(value) => setData('current_password', value)}
                                />
                            )}
                        </SettingsField>

                        <SettingsField
                            id="password"
                            label="New password"
                            helper="Use at least 8 characters."
                            error={errors.password}
                        >
                            {(fieldProps) => (
                                <PasswordInput
                                    fieldProps={fieldProps}
                                    name="password"
                                    label="New password"
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(value) => setData('password', value)}
                                />
                            )}
                        </SettingsField>

                        <SettingsField
                            id="password_confirmation"
                            label="Confirm new password"
                            helper={passwordMatchHelper}
                            error={errors.password_confirmation ?? passwordMatchError}
                        >
                            {(fieldProps) => (
                                <PasswordInput
                                    fieldProps={fieldProps}
                                    name="password_confirmation"
                                    label="Confirm new password"
                                    autoComplete="new-password"
                                    value={data.password_confirmation}
                                    onChange={(value) => setData('password_confirmation', value)}
                                    onBlur={() => setConfirmationTouched(true)}
                                />
                            )}
                        </SettingsField>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <SettingsSubmitButton
                                label="Save password"
                                processing={processing}
                                disabled={confirmationMismatch}
                            />
                            <SavedIndicator show={recentlySuccessful} statusRef={savedStatusRef} />
                        </div>
                    </form>
                </SettingsSection>
            </SettingsLayout>
        </AppLayout>
    );
}

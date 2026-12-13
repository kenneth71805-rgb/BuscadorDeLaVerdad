import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';
import { getStaffAvatarPalette, getStaffInitials } from '@/lib/staff-display';
import { Transition } from '@headlessui/react';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useState, type ReactNode, type Ref, type RefObject } from 'react';

export type SettingsFieldInputProps = {
    id: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
};

export function SettingsSection({
    id,
    title,
    description,
    children,
}: {
    id: string;
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <section aria-labelledby={id} className="border-border space-y-5 border-b pb-7 last:border-b-0 last:pb-0">
            <header className="space-y-1">
                <h2 id={id} className="font-display text-xl font-semibold tracking-tight">
                    {title}
                </h2>
                <p className="text-muted-foreground text-sm leading-5">{description}</p>
            </header>
            {children}
        </section>
    );
}

export function SettingsField({
    id,
    label,
    helper,
    error,
    children,
}: {
    id: string;
    label: string;
    helper?: string;
    error?: string;
    children: (props: SettingsFieldInputProps) => ReactNode;
}) {
    const helperId = `${id}-help`;
    const errorId = `${id}-error`;
    const describedBy = [helper ? helperId : null, error ? errorId : null].filter(Boolean).join(' ');

    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            {children({
                id,
                'aria-describedby': describedBy || undefined,
                'aria-invalid': error ? true : undefined,
            })}
            {helper && (
                <p id={helperId} className="text-muted-foreground text-sm leading-5">
                    {helper}
                </p>
            )}
            {error && <InputError id={errorId} message={error} className="text-destructive" />}
        </div>
    );
}

export function SettingsErrorSummary({
    errors,
    title = 'Review the following errors.',
    summaryRef,
}: {
    errors: Record<string, string | undefined>;
    title?: string;
    summaryRef: RefObject<HTMLDivElement | null>;
}) {
    const messages = Object.values(errors).filter((message): message is string => Boolean(message));

    if (messages.length === 0) {
        return null;
    }

    return (
        <div
            ref={summaryRef}
            role="alert"
            aria-live="assertive"
            tabIndex={-1}
            className="border-destructive/40 bg-destructive/5 rounded-lg border p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            <p className="text-foreground text-sm font-semibold">{title}</p>
            <ul className="mt-1 list-inside list-disc space-y-1 text-sm text-destructive">
                {messages.map((message, index) => (
                    <li key={`${index}-${message}`}>{message}</li>
                ))}
            </ul>
        </div>
    );
}

export function SavedIndicator({
    show,
    statusRef,
}: {
    show: boolean;
    statusRef?: RefObject<HTMLSpanElement | null>;
}) {
    return (
        <Transition
            show={show}
            enter="motion-safe:transition-opacity motion-safe:duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="motion-safe:transition-opacity motion-safe:duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
        >
            <span ref={statusRef} role="status" aria-live="polite" tabIndex={-1} className="text-muted-foreground text-sm">
                Saved
            </span>
        </Transition>
    );
}

export function SettingsSubmitButton({
    label,
    processing,
    disabled = false,
}: {
    label: string;
    processing: boolean;
    disabled?: boolean;
}) {
    return (
        <Button type="submit" disabled={processing || disabled}>
            {processing && <LoaderCircle aria-hidden="true" className="animate-spin" />}
            {label}
        </Button>
    );
}

export function PasswordInput({
    fieldProps,
    name,
    value,
    onChange,
    autoComplete,
    label,
    required = true,
    inputRef,
    onBlur,
}: {
    fieldProps: SettingsFieldInputProps;
    name: string;
    value: string;
    onChange: (value: string) => void;
    autoComplete: 'current-password' | 'new-password';
    label: string;
    required?: boolean;
    inputRef?: Ref<HTMLInputElement>;
    onBlur?: () => void;
}) {
    const [visible, setVisible] = useState(false);
    const ToggleIcon = visible ? EyeOff : Eye;
    const toggleLabel = `${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`;

    return (
        <div className="relative">
            <Input
                {...fieldProps}
                ref={inputRef}
                name={name}
                type={visible ? 'text' : 'password'}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onBlur={onBlur}
                autoComplete={autoComplete}
                required={required}
                className="pr-12"
            />
            <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={toggleLabel}
                aria-pressed={visible}
                onClick={() => setVisible((current) => !current)}
                className="absolute top-1/2 right-1 -translate-y-1/2"
            >
                <ToggleIcon aria-hidden="true" />
            </Button>
        </div>
    );
}

export function ProfileIdentity({
    user,
    accountDetails,
}: {
    user: { id: number; name: string; email: string };
    accountDetails: { roleLabel: string | null; sections: { id: number; name: string }[] };
}) {
    return (
        <div className="flex items-start gap-4">
            <span
                aria-hidden="true"
                className={`flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-1 ring-black/5 ${getStaffAvatarPalette(user.id, user.email)}`}
            >
                {getStaffInitials(user.name)}
            </span>
            <div className="min-w-0 space-y-1">
                <p className="text-foreground font-semibold">{user.name}</p>
                <p className="text-muted-foreground break-all text-sm">{user.email}</p>
                {accountDetails.roleLabel && (
                    <>
                        <div className="flex flex-wrap gap-2 pt-1">
                            <span className="bg-primary/10 text-primary inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold">
                                {accountDetails.roleLabel}
                            </span>
                            {accountDetails.sections.length > 0 ? (
                                accountDetails.sections.map((section) => (
                                    <span
                                        key={section.id}
                                        className="bg-secondary text-secondary-foreground inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
                                    >
                                        {section.name}
                                    </span>
                                ))
                            ) : (
                                <span className="text-muted-foreground px-1 py-1 text-xs">No sections assigned</span>
                            )}
                        </div>
                        <p className="text-muted-foreground text-xs">Role and section assignments are managed by an administrator.</p>
                    </>
                )}
            </div>
        </div>
    );
}

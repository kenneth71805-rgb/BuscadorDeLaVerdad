import { Head, useForm } from '@inertiajs/react';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';

import TextLink from '@/components/text-link';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

interface LoginForm {
    [key: string]: string | boolean;
    email: string;
    password: string;
}

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

interface FieldErrors {
    email?: string;
    password?: string;
}

type ServerAlert = {
    kind: 'credentials' | 'network' | 'throttle' | 'locked';
    message: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login({ status, canResetPassword }: LoginProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [capsLockActive, setCapsLockActive] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({ email: false, password: false });
    const [serverAlert, setServerAlert] = useState<ServerAlert | null>(null);
    const [failureCount, setFailureCount] = useState(0);
    const emailRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);
    const alertRef = useRef<HTMLDivElement>(null);
    const submitInFlightRef = useRef(false);
    const { data, setData, post, processing, reset } = useForm<LoginForm>({
        email: '',
        password: '',
    });

    useEffect(() => {
        const desktop = window.matchMedia('(min-width: 768px)');
        const finePointer = window.matchMedia('(pointer: fine)');

        if (desktop.matches && finePointer.matches) {
            window.requestAnimationFrame(() => emailRef.current?.focus({ preventScroll: true }));
        }
    }, []);

    const validateEmail = (value: string): string | undefined => {
        if (!value.trim()) {
            return 'Email address is required.';
        }
        if (!EMAIL_PATTERN.test(value.trim())) {
            return 'Enter a valid email address.';
        }
        return undefined;
    };

    const validatePassword = (value: string): string | undefined => {
        if (!value) {
            return 'Password is required.';
        }
        return undefined;
    };

    const focusAlert = (): void => {
        window.requestAnimationFrame(() => alertRef.current?.focus());
    };

    const handleBlur = (field: 'email' | 'password'): void => {
        setTouched((current) => ({ ...current, [field]: true }));
        setFieldErrors((current) => ({
            ...current,
            [field]: field === 'email' ? validateEmail(data.email) : validatePassword(data.password),
        }));
        if (field === 'password') {
            setCapsLockActive(false);
        }
    };

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();

        if (submitInFlightRef.current || processing) {
            return;
        }

        const emailError = validateEmail(data.email);
        const passwordError = validatePassword(data.password);
        setTouched({ email: true, password: true });
        setFieldErrors({ email: emailError, password: passwordError });

        if (emailError || passwordError) {
            window.requestAnimationFrame(() => (emailError ? emailRef.current : passwordRef.current)?.focus());
            return;
        }

        if (!navigator.onLine) {
            reset('password');
            setServerAlert({ kind: 'network', message: 'You appear to be offline. Check your connection and try again.' });
            focusAlert();
            return;
        }

        submitInFlightRef.current = true;
        setServerAlert(null);
        post(route('login'), {
            preserveScroll: true,
            onError: (inertiaErrors) => {
                reset('password');
                setFailureCount((count) => count + 1);

                const emailServerError = inertiaErrors.email;
                const serverMessage = typeof emailServerError === 'string' ? emailServerError : '';
                const normalized = serverMessage.toLowerCase();

                if (/too many|throttle|try again/i.test(normalized)) {
                    const minuteMatch = serverMessage.match(/(\d+)\s*minute/i);
                    const minutes = minuteMatch ? minuteMatch[1] : null;
                    setServerAlert({
                        kind: 'throttle',
                        message: minutes
                            ? `Too many attempts, try again in ${minutes} minute${minutes === '1' ? '' : 's'}.`
                            : 'Too many attempts, try again shortly.',
                    });
                } else if (/locked|inactive|disabled/i.test(normalized)) {
                    setServerAlert({ kind: 'locked', message: 'This account is locked or unavailable. Contact the newsroom administrator.' });
                } else {
                    setServerAlert({ kind: 'credentials', message: 'Invalid email or password.' });
                }

                focusAlert();
            },
            onFinish: () => {
                submitInFlightRef.current = false;
                reset('password');
            },
        });
    };

    const emailValid = touched.email && !validateEmail(data.email);
    const passwordValid = touched.password && !validatePassword(data.password);
    const emailDescription = fieldErrors.email ? 'email-error' : undefined;
    const passwordDescription = [fieldErrors.password ? 'password-error' : null, capsLockActive ? 'caps-lock-warning' : null]
        .filter((id): id is string => Boolean(id))
        .join(' ') || undefined;

    // TODO: If a CAPTCHA provider is supported by the backend, render it here after repeated failures.
    // A typed hook should pass the provider response through the existing login request contract.
    const captchaHookRequired = failureCount >= 3;

    // TODO: The backend already redirects 2FA users to the separate challenge route.
    // Do not add an inline 2FA field without an approved backend/session contract change.
    const inlineTwoFactorFeatureEnabled =
        import.meta.env.VITE_ENABLE_LOGIN_2FA === 'true';

    return (
        <AuthLayout title="Staff sign in" description="Use your Los Sueños account to continue.">
            <Head title="Staff sign in – Los Sueños">
                <meta name="robots" content="noindex" />
            </Head>

            {status && (
                <div role="status" className="mb-5 rounded-md border border-[var(--auth-success-border)] bg-[var(--auth-success-bg)] px-4 py-3 text-sm text-[var(--auth-success-text)]">
                    {status}
                </div>
            )}

            {serverAlert && (
                <div
                    ref={alertRef}
                    role="alert"
                    aria-live="assertive"
                    tabIndex={-1}
                    className="auth-alert mb-5 rounded-md border px-4 py-3 text-sm"
                >
                    {serverAlert.message}
                </div>
            )}

            {captchaHookRequired ? (
                // The hook intentionally renders nothing until backend CAPTCHA support is implemented.
                <div hidden />
            ) : null}

            <form
                method="post"
                action={route('login')}
                noValidate
                className="flex flex-col gap-5"
                aria-busy={processing}
                onSubmit={submit}
            >
                <div className="grid gap-5">
                    <div className="grid gap-2">
                        <Label htmlFor="email" className="auth-label">
                            Email address
                        </Label>
                        <Input
                            ref={emailRef}
                            id="email"
                            name="email"
                            type="email"
                            inputMode="email"
                            autoComplete="username"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            required
                            value={data.email}
                            onChange={(event) => {
                                setData('email', event.target.value);
                                if (touched.email) {
                                    setFieldErrors((current) => ({ ...current, email: validateEmail(event.target.value) }));
                                }
                            }}
                            onBlur={() => handleBlur('email')}
                            placeholder="you@example.com"
                            aria-invalid={Boolean(fieldErrors.email)}
                            aria-describedby={emailDescription}
                            className={`auth-input ${fieldErrors.email ? 'auth-input-error' : emailValid ? 'auth-input-success' : ''}`}
                        />
                        {fieldErrors.email ? (
                            <p id="email-error" className="auth-field-error">
                                {fieldErrors.email}
                            </p>
                        ) : null}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="password" className="auth-label">
                            Password
                        </Label>
                        <div className="relative">
                            <Input
                                ref={passwordRef}
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                required
                                value={data.password}
                                onChange={(event) => {
                                    setData('password', event.target.value);
                                    if (touched.password) {
                                        setFieldErrors((current) => ({ ...current, password: validatePassword(event.target.value) }));
                                    }
                                }}
                                onBlur={() => handleBlur('password')}
                                onKeyDown={(event) => setCapsLockActive(event.getModifierState('CapsLock'))}
                                onKeyUp={(event) => setCapsLockActive(event.getModifierState('CapsLock'))}
                                placeholder="Enter your password"
                                aria-invalid={Boolean(fieldErrors.password)}
                                aria-describedby={passwordDescription}
                                className={`auth-input pr-14 ${fieldErrors.password ? 'auth-input-error' : passwordValid ? 'auth-input-success' : ''}`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((visible) => !visible)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                aria-pressed={showPassword}
                                className="auth-password-toggle"
                            >
                                {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                            </button>
                        </div>
                        {capsLockActive ? (
                            <p id="caps-lock-warning" className="auth-caps-warning">
                                Caps Lock is on.
                            </p>
                        ) : null}
                        {fieldErrors.password ? (
                            <p id="password-error" className="auth-field-error">
                                {fieldErrors.password}
                            </p>
                        ) : null}
                    </div>

                    {canResetPassword ? (
                        <div className="flex min-h-11 items-center">
                            <TextLink href={route('password.request')} className="auth-forgot-link">
                                Forgot password
                            </TextLink>
                        </div>
                    ) : null}

                    {inlineTwoFactorFeatureEnabled ? null : null}

                    <button type="submit" className="auth-submit" disabled={processing || submitInFlightRef.current} aria-busy={processing}>
                        {processing ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
                        {processing ? 'Signing in...' : 'Sign in'}
                    </button>
                </div>
            </form>
        </AuthLayout>
    );
}

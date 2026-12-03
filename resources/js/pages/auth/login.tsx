import { Head, useForm } from '@inertiajs/react';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

interface LoginForm {
    email: string;
    password: string;
    remember: boolean;
}

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout title="Staff sign in" description="Use your Los Sueños account to continue.">
            <Head title="Log in" />

            {status && (
                <div role="status" className="border-forest/15 bg-forest/5 text-forest mb-6 rounded-xl border px-4 py-3 text-sm font-medium">
                    {status}
                </div>
            )}

            <form className="flex flex-col gap-5" onSubmit={submit}>
                <div className="grid gap-5">
                    <div className="grid gap-2">
                        <Label htmlFor="email" className="text-ink font-sans text-xs font-semibold tracking-wide">
                            Email address
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            required
                            autoFocus
                            tabIndex={1}
                            autoComplete="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="you@example.com"
                            className="border-paper-edge placeholder:text-ink-soft/60 focus-visible:ring-forest/25 bg-white text-base shadow-sm"
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-2">
                        <div className="flex items-center">
                            <Label htmlFor="password" className="text-ink font-sans text-xs font-semibold tracking-wide">
                                Password
                            </Label>
                            {canResetPassword && (
                                <TextLink
                                    href={route('password.request')}
                                    className="text-forest ml-auto font-sans text-xs font-semibold"
                                    tabIndex={5}
                                >
                                    Forgot password
                                </TextLink>
                            )}
                        </div>
                        <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Enter your password"
                                className="border-paper-edge placeholder:text-ink-soft/60 focus-visible:ring-forest/25 bg-white pr-12 text-base shadow-sm"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((visible) => !visible)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                aria-pressed={showPassword}
                                className="text-ink-soft hover:text-forest absolute top-1/2 right-3 flex size-8 -translate-y-1/2 items-center justify-center rounded-md transition-colors"
                            >
                                {showPassword ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                            </button>
                        </div>
                        <InputError message={errors.password} />
                    </div>

                    <div className="flex items-center space-x-3">
                        <Checkbox
                            id="remember"
                            name="remember"
                            tabIndex={3}
                            checked={data.remember}
                            onCheckedChange={(checked) => setData('remember', checked === true)}
                            className="border-paper-edge data-[state=checked]:border-forest data-[state=checked]:bg-forest"
                        />
                        <Label htmlFor="remember" className="text-ink-soft cursor-pointer font-sans text-sm">
                            Remember me
                        </Label>
                    </div>

                    <Button
                        type="submit"
                        className="bg-forest hover:bg-forest-deep mt-2 h-11 w-full rounded-md font-sans text-sm font-semibold shadow-none"
                        tabIndex={4}
                        disabled={processing}
                    >
                        {processing ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
                        {processing ? 'Signing in...' : 'Sign in'}
                    </Button>
                </div>
            </form>
        </AuthLayout>
    );
}

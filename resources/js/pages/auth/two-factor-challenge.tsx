import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function TwoFactorChallenge() {
    const { data, setData, post, processing, errors } = useForm({ code: '' });
    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('two-factor.challenge'));
    };

    return (
        <AuthLayout title="Verify your sign-in" description="Enter the six-digit code from your authenticator app.">
            <Head title="Two-factor verification" />
            <form onSubmit={submit} className="mt-6 grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="code">Authenticator code</Label>
                    <Input
                        id="code"
                        value={data.code}
                        onChange={(event) => setData('code', event.target.value)}
                        autoComplete="one-time-code"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        autoFocus
                    />
                    <InputError message={errors.code} />
                </div>
                <Button type="submit" disabled={processing}>
                    Verify and sign in
                </Button>
            </form>
        </AuthLayout>
    );
}

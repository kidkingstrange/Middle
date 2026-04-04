"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export default function RegisterPage() {
    const supabase = createClient();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;
        const firstName = formData.get("firstName") as string;
        const lastName = formData.get("lastName") as string;

        const { error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    first_name: firstName,
                    last_name: lastName,
                },
                // In a real app we might require email confirmation. We'll disable it for easier testing if not enabled on Supabase.
            }
        });

        if (signUpError) {
            setError(signUpError.message);
            setLoading(false);
            return;
        }

        setSuccess(true);
        setLoading(false);
    }

    if (success) {
        return (
            <div className="text-center space-y-4">
                <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Check your email</h1>
                <p className="text-neutral-400">
                    We&apos;ve sent you a registration confirmation link. Please verify your email to continue.
                </p>
                <div className="pt-4">
                    <Link href="/login">
                        <Button variant="outline" className="w-full">
                            Return to login
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="text-center">
                <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Create an account</h1>
                <p className="text-sm text-neutral-400 mt-2">Join middle to start shopping</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-neutral-700">First Name</Label>
                        <Input id="firstName" name="firstName" required className="focus:ring-primary/50" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-neutral-700">Last Name</Label>
                        <Input id="lastName" name="lastName" required className="focus:ring-primary/50" />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email" className="text-neutral-700">Email address</Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="you@example.com"
                        className="focus:ring-primary/50"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password" className="text-neutral-700">Password</Label>
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={6}
                        className="focus:ring-primary/50"
                    />
                    <p className="text-xs text-neutral-400">Must be at least 6 characters long.</p>
                </div>

                {error && (
                    <div className="p-3 bg-error/10 text-error text-sm rounded-md border border-error/20">
                        {error}
                    </div>
                )}

                <Button
                    type="submit"
                    className="w-full btn-primary"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating account...
                        </>
                    ) : (
                        "Create account"
                    )}
                </Button>
            </form>

            <div className="text-center text-sm text-neutral-400">
                Already have an account?{" "}
                <Link href="/login" className="font-medium text-primary hover:text-primary-dark transition-colors">
                    Sign in
                </Link>
            </div>
        </div>
    );
}

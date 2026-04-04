"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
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

        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`,
        });

        if (resetError) {
            setError(resetError.message);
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
                    We&apos;ve sent you a password reset link. Please check your inbox and follow the instructions to create a new password.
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
                <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Reset password</h1>
                <p className="text-sm text-neutral-400 mt-2">Enter your email and we&apos;ll send you a reset link</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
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
                            Sending link...
                        </>
                    ) : (
                        "Send reset link"
                    )}
                </Button>
            </form>

            <div className="text-center text-sm text-neutral-400">
                Remember your password?{" "}
                <Link href="/login" className="font-medium text-primary hover:text-primary-dark transition-colors">
                    Back to login
                </Link>
            </div>
        </div>
    );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { robots: { index: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen lg:grid lg:grid-cols-2">
            <div className="on-dark flex flex-col justify-between bg-plum px-4 py-5 text-white md:px-8 lg:p-12">
                <Link href="/" className="self-start" aria-label="Middle, home"><Logo /></Link>
                <p className="hidden max-w-md text-5xl font-semibold leading-[1.05] tracking-tight lg:block">Good things, fairly priced.</p>
            </div>
            <main className="flex flex-col justify-center px-4 py-10 md:px-8"><div className="mx-auto w-full max-w-md">{children}</div></main>
        </div>
    );
}

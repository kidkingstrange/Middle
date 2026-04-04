import Link from "next/link";
import { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-primary-faint flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Decorative background elements matching the Purple theme */}
            <div className="absolute top-0 left-1/2 -ml-[25vw] w-[50vw] h-[50vh] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-[40vw] h-[40vh] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <Link href="/" className="flex justify-center flex-col items-center group">
                    {/* Brand Logo */}
                    <h2 className="text-center text-4xl font-brand font-bold text-primary tracking-tight transition-transform duration-300 group-hover:scale-105">
                        middle<span className="text-accent">.</span>
                    </h2>
                </Link>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="bg-white py-8 px-4 shadow-xl shadow-primary/5 sm:rounded-xl sm:px-10 border border-primary/10">
                    {children}
                </div>
            </div>
        </div>
    );
}

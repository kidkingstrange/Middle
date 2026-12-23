import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
    return (
        <main className="on-dark flex min-h-screen flex-col bg-plum px-4 py-5 text-white md:p-12">
            <Link href="/" className="self-start" aria-label="Middle, home"><Logo /></Link>
            <div className="my-auto"><h1 className="text-5xl md:text-7xl">There&apos;s nothing here.</h1><p className="mb-7 mt-4 text-lg text-lilac">The link may be old, or the item has left the shop.</p><Link href="/products" className="btn-light">See everything</Link></div>
        </main>
    );
}

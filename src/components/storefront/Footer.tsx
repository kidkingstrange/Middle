import Link from "next/link";
import { Logo } from "@/components/Logo";
import { store } from "@/lib/config";
import type { Settings } from "@/lib/settings";
import { Newsletter } from "./Newsletter";

const GROUPS = [
    { title: "Shop", links: [["Everything", "/products"], ...(store.showDownloads ? [["To your door", "/products?type=physical"], ["Downloads", "/products?type=digital"]] : []), ["Reduced", "/products?sale=1"]] },
    { title: "Help", links: [["Delivery and payment", "/help"], ["Your orders", "/orders"], ["Saved items", "/saved"], ["Privacy", "/privacy"]] },
];

export function Footer({ settings }: { settings: Settings }) {
    const contact = [
        settings.email && ["Email", `mailto:${settings.email}`],
        settings.whatsapp && ["WhatsApp", `https://wa.me/${settings.whatsapp}`],
        settings.instagram && ["Instagram", `https://instagram.com/${settings.instagram.replace(/^@/, "")}`],
    ].filter(Boolean) as string[][];
    const help = settings.returnsPolicy ? [...GROUPS[1].links.slice(0, 1), ["Returns", "/returns"], ...GROUPS[1].links.slice(1)] : GROUPS[1].links;
    const groups = [GROUPS[0], { title: "Help", links: help }, ...(contact.length ? [{ title: "Talk to us", links: contact }] : [])];

    return (
        <footer className="on-dark mt-auto bg-plum text-white">
            <div className="container grid gap-12 py-14 md:grid-cols-2 md:py-20">
                <Newsletter />
                <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:justify-self-end md:gap-16">
                    {groups.map((g) => (
                        <div key={g.title}>
                            <h2 className="mb-2 text-base tracking-normal">{g.title}</h2>
                            <ul>{g.links.map(([name, href]) => <li key={href}><Link href={href} className="flex min-h-10 items-center text-lilac hover:text-white">{name}</Link></li>)}</ul>
                        </div>
                    ))}
                </div>
            </div>
            <div className="container"><div className="flex items-center justify-between border-t border-white/20 py-6">
                <Logo className="text-xl" />
                <p className="text-sm text-lilac">© {new Date().getFullYear()} {store.name}</p>
            </div></div>
        </footer>
    );
}

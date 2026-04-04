import Link from "next/link";
import { Instagram, Twitter } from "lucide-react";

export function Footer() {
    return (
        <footer className="bg-neutral-900 border-t border-border-light text-white/60 pt-12 pb-6 px-4 md:px-6 w-full mt-auto mb-16 md:mb-0">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {/* Column 1: Brand */}
                    <div className="col-span-2 md:col-span-1 border-b border-white/10 md:border-transparent pb-6 md:pb-0">
                        <Link href="/" className="inline-block group interactive mb-2">
                            <span className="font-brand font-bold text-xl text-white tracking-tight">middle<span className="text-accent">.</span></span>
                        </Link>
                        <p className="text-sm text-white/40 max-w-xs leading-relaxed">
                            Quality finds at honest prices.
                        </p>
                    </div>

                    {/* Column 2: Shop */}
                    <div>
                        <h3 className="text-white font-bold mb-4">Shop</h3>
                        <ul className="space-y-3 text-sm">
                            <li><Link href="/products" className="interactive hover:text-white">All Products</Link></li>
                            <li><Link href="/products?type=physical" className="interactive hover:text-white">Physical Goods</Link></li>
                            <li><Link href="/products?type=digital" className="interactive hover:text-white">Digital Downloads</Link></li>
                            <li><Link href="/products?new=true" className="interactive hover:text-white">New Arrivals</Link></li>
                            <li><Link href="/products?sale=true" className="interactive hover:text-white">On Sale</Link></li>
                        </ul>
                    </div>

                    {/* Column 3: Support */}
                    <div>
                        <h3 className="text-white font-bold mb-4">Support</h3>
                        <ul className="space-y-3 text-sm">
                            <li><Link href="/faq" className="interactive hover:text-white">FAQ</Link></li>
                            <li><Link href="/shipping" className="interactive hover:text-white">Shipping & Returns</Link></li>
                            <li><Link href="/contact" className="interactive hover:text-white">Contact Us</Link></li>
                            <li><Link href="/terms" className="interactive hover:text-white">Terms of Service</Link></li>
                        </ul>
                    </div>

                    {/* Column 4: Connect */}
                    <div>
                        <h3 className="text-white font-bold mb-4">Connect</h3>
                        <div className="flex gap-3">
                            <a href="#" className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center interactive hover:bg-white/10 hover:border-white/40 text-white" aria-label="Instagram">
                                <Instagram className="w-4 h-4" />
                            </a>
                            <a href="#" className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center interactive hover:bg-white/10 hover:border-white/40 text-white" aria-label="Twitter">
                                <Twitter className="w-4 h-4" />
                            </a>
                            <a href="#" className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center interactive hover:bg-white/10 hover:border-white/40 text-white" aria-label="WhatsApp">
                                {/* Using an SVG path for WhatsApp as it's not in standard lucide-react sometimes, or just a Phone icon */}
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-phone"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-xs text-white/30 gap-4">
                    <p>© {new Date().getFullYear()} Middle. All rights reserved.</p>
                    <div className="flex gap-4">
                        <Link href="/privacy" className="interactive hover:text-white">Privacy Policy</Link>
                        <span>·</span>
                        <Link href="/terms" className="interactive hover:text-white">Terms</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}

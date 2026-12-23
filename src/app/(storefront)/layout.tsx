import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { ShopProvider } from "@/components/storefront/ShopContext";
import { getSettings } from "@/lib/settings";

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
    const settings = await getSettings();
    const { deliveryFee, freeDeliveryOver, deliveryTime } = settings;
    return (
        <ShopProvider terms={{ deliveryFee, freeDeliveryOver, deliveryTime }}>
            <a href="#main" className="sr-only z-50 rounded-md bg-plum px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
            <div className="flex min-h-screen flex-col">
                <Navbar />
                <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
                <Footer settings={settings} />
            </div>
        </ShopProvider>
    );
}

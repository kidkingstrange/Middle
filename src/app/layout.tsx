import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import { Toaster } from "sonner";
import { store } from "@/lib/config";
import "./globals.css";

const onest = Onest({ subsets: ["latin", "latin-ext"], variable: "--font-onest" });

const description = "Things for your home, desk and wardrobe, plus instant downloads. Pay by card, transfer or USSD, with delivery across Nigeria.";

export const metadata: Metadata = {
  metadataBase: new URL(store.url),
  title: { default: `${store.name} | ${store.tagline}`, template: `%s | ${store.name}` },
  description,
  openGraph: { type: "website", siteName: store.name, locale: "en_NG", description },
};

export const viewport: Viewport = { themeColor: "#36124a" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-NG">
      <body className={onest.variable}>
        {children}
        <Toaster position="top-center" toastOptions={{ style: { fontFamily: "var(--font-onest)" } }} />
      </body>
    </html>
  );
}

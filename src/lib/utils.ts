import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const naira = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 2 });

/** ₦65,000. Kobo appear only when there are some. */
export function formatCurrency(amount: number) {
  return `₦${naira.format(Number(amount) || 0)}`;
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });
}

/** Only same-site paths, so a login link cannot bounce people elsewhere. */
export function safePath(value: string | null | undefined, fallback = "/") {
  return value && /^\/(?![/\\])/.test(value) ? value : fallback;
}

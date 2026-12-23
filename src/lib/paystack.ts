import "server-only";
import crypto from "node:crypto";

const base = process.env.PAYSTACK_API_URL || "https://api.paystack.co";
const secret = () => process.env.PAYSTACK_SECRET_KEY || "";

export const paymentsEnabled = () => Boolean(secret()) && !secret().includes("your-secret-key");

async function call<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(base + path, {
        ...init,
        cache: "no-store",
        headers: { Authorization: `Bearer ${secret()}`, "Content-Type": "application/json" },
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.status) throw new Error(`Paystack ${path.split("/").slice(0, 3).join("/")}: ${json?.message ?? res.status}`);
    return json.data as T;
}

export function startPayment(input: { email: string; amountKobo: number; reference: string; callbackUrl: string; orderNumber: string }) {
    return call<{ authorization_url: string }>("/transaction/initialize", {
        method: "POST",
        body: JSON.stringify({
            email: input.email,
            amount: input.amountKobo,
            currency: "NGN",
            reference: input.reference,
            callback_url: input.callbackUrl,
            metadata: { order_number: input.orderNumber },
        }),
    });
}

export function verifyPayment(reference: string) {
    return call<{ status: string; amount: number; currency: string; reference: string }>(`/transaction/verify/${encodeURIComponent(reference)}`);
}

export function isSignedByPaystack(payload: string, signature: string | null) {
    if (!signature || !paymentsEnabled()) return false;
    const expected = Buffer.from(crypto.createHmac("sha512", secret()).update(payload).digest("hex"));
    const given = Buffer.from(signature);
    return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}

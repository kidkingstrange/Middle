"use client";

import { useEffect } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { toast } from "sonner";
import { saveSettings } from "./save";

type Values = Record<string, string | number | null>;

export function SettingsForm({ values }: { values: Values }) {
    const [state, action] = useFormState(saveSettings, {});
    useEffect(() => { if (state.ok) toast.success("Saved"); if (state.error) toast.error(state.error); }, [state]);
    const v = (k: string) => values[k] ?? "";
    const panel = "space-y-5 rounded-lg border bg-white p-5";

    return (
        <form action={action} className="grid items-start gap-6 lg:grid-cols-2">
            <section className={panel}>
                <h2 className="text-xl">Delivery and returns</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Delivery fee (₦)" name="delivery_fee" type="number" min={0} step="0.01" required defaultValue={v("delivery_fee")} />
                    <Input label="Free delivery from (₦)" name="free_delivery_over" type="number" min={1} step="0.01" defaultValue={v("free_delivery_over")} hint="Leave empty for never." />
                </div>
                <Input label="How long delivery takes" name="delivery_time" maxLength={300} defaultValue={v("delivery_time")} hint="Shown on every product. For example: Lagos 1 to 2 days, other states 3 to 5." />
                <div>
                    <label className="label" htmlFor="returns_policy">Returns policy</label>
                    <textarea id="returns_policy" name="returns_policy" rows={8} maxLength={6000} defaultValue={v("returns_policy")} aria-describedby="returns-hint" className="field" />
                    <p id="returns-hint" className="mt-1.5 text-sm text-sub">The Returns page appears once you write this. Say how many days people have, what can&apos;t come back, who pays for the return, and how the refund is made.</p>
                </div>
            </section>
            <section className={panel}>
                <h2 className="text-xl">Contact</h2>
                <Input label="Email for customers" name="contact_email" type="email" defaultValue={v("contact_email")} />
                <Input label="WhatsApp number" name="whatsapp" type="tel" defaultValue={v("whatsapp")} placeholder="0801 234 5678" />
                <Input label="Instagram name" name="instagram" defaultValue={v("instagram")} />
                <p className="text-sm text-sub">Anything left empty is not shown in the shop.</p>
                <h2 className="border-t pt-5 text-xl">New orders</h2>
                <Input label="Send order alerts to" name="order_alert_email" type="email" defaultValue={v("order_alert_email")} hint="Only you see this address. If empty, alerts go to the email above." />
            </section>
            <div className="lg:col-span-2">
                {state.error && <p role="alert" className="mb-4 rounded-md border border-destructive bg-white p-4 text-destructive">{state.error}</p>}
                <Save />
            </div>
        </form>
    );
}

function Save() {
    const { pending } = useFormStatus();
    return <button className="btn-primary max-sm:w-full" disabled={pending}>{pending ? "Saving…" : "Save settings"}</button>;
}

function Input({ label, hint, name, ...props }: { label: string; hint?: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <div>
            <label className="label" htmlFor={name}>{label}</label>
            <input id={name} name={name} className="field" aria-describedby={hint ? `${name}-hint` : undefined} {...props} />
            {hint && <p id={`${name}-hint`} className="mt-1.5 text-sm text-sub">{hint}</p>}
        </div>
    );
}

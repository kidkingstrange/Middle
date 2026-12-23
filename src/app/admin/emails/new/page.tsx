"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { PageHead } from "@/components/admin/parts";

const GROUPS = [["newsletter", "Mailing list"], ["all", "Mailing list and all customers"], ["new", "New customers"], ["returning", "Returning customers"], ["vip", "VIP customers"]];

export default function NewEmailPage() {
    const router = useRouter();
    const [draft, setDraft] = useState({ name: "", subject: "", segment: "newsletter", message: "" });
    const [step, setStep] = useState<"write" | "check" | "sending">("write");
    const [error, setError] = useState("");
    const bind = (k: keyof typeof draft) => ({ id: k, name: k, required: true, className: "field", value: draft[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setDraft((d) => ({ ...d, [k]: e.target.value })) });
    const group = GROUPS.find(([v]) => v === draft.segment)![1];

    async function send() {
        setStep("sending");
        setError("");
        try {
            const res = await fetch("/api/admin/campaigns", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            toast.success(`Sent to ${data.sent} ${data.sent === 1 ? "person" : "people"}`);
            router.push("/admin/emails");
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not send. Please try again.");
            setStep("write");
        }
    }

    return (
        <div className="max-w-2xl">
            <PageHead title={step === "write" ? "Write an email" : "Ready to send?"} />
            {error && <p role="alert" className="mb-5 rounded-md border border-destructive bg-white p-4 text-destructive">{error}</p>}
            {step === "write" ? (
                <form onSubmit={(e) => { e.preventDefault(); setStep("check"); }} className="space-y-5 rounded-lg border bg-white p-5">
                    <div><label className="label" htmlFor="segment">Send to</label><select {...bind("segment")}>{GROUPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
                    <div><label className="label" htmlFor="subject">Subject</label><input {...bind("subject")} maxLength={200} /></div>
                    <div><label className="label" htmlFor="message">Message</label><textarea {...bind("message")} rows={10} maxLength={10000} /><p className="mt-1.5 text-sm text-sub">Plain text. Leave an empty line between paragraphs. A shop button and an unsubscribe link are added for you.</p></div>
                    <div><label className="label" htmlFor="name">Name for your own records</label><input {...bind("name")} maxLength={120} /></div>
                    <button className="btn-primary">Check it</button>
                </form>
            ) : (
                <div className="rounded-lg border bg-white p-5">
                    <p className="text-sub">To: {group}</p>
                    <h2 className="mt-1 text-2xl">{draft.subject}</h2>
                    <p className="my-5 whitespace-pre-line border-y py-5">{draft.message}</p>
                    <p className="mb-5 text-sub">Once sent, an email can&apos;t be called back.</p>
                    <div className="flex flex-wrap gap-3"><button className="btn-primary" onClick={send} disabled={step === "sending"}>{step === "sending" ? "Sending…" : "Send now"}</button><button className="btn-outline" onClick={() => setStep("write")} disabled={step === "sending"}>Keep editing</button></div>
                </div>
            )}
        </div>
    );
}

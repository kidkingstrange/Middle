import { cn } from "@/lib/utils";
import type { Order } from "@/types";

export function PageHead({ title, note, children }: { title: string; note?: string; children?: React.ReactNode }) {
    return (
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div><h1 className="text-3xl md:text-4xl">{title}</h1>{note && <p className="mt-1.5 text-sub">{note}</p>}</div>
            {children}
        </div>
    );
}

export const Panel = ({ className, children }: { className?: string; children: React.ReactNode }) =>
    <div className={cn("overflow-hidden rounded-lg border bg-white", className)}>{children}</div>;

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="px-5 py-10 text-sub">{children}</p>;

/** What the shop owner needs to know about an order, in one word or two. */
export function orderState(o: Pick<Order, "status" | "payment_status">) {
    if (o.status === "cancelled") return { label: "Cancelled", tone: "bg-mist text-sub" };
    if (o.payment_status !== "paid") return { label: "Not paid", tone: "bg-mist text-sub" };
    if (o.status === "processing") return { label: "To pack", tone: "bg-plum text-white" };
    if (o.status === "shipped") return { label: "On the way", tone: "bg-lilac text-plum" };
    return { label: "Delivered", tone: "bg-leaf/10 text-leaf" };
}

export function StatePill({ order }: { order: Pick<Order, "status" | "payment_status"> }) {
    const s = orderState(order);
    return <span className={cn("inline-block whitespace-nowrap rounded-sm px-2 py-1 text-sm font-medium", s.tone)}>{s.label}</span>;
}

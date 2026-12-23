import { formatCurrency, cn } from "@/lib/utils";
import { isReduced } from "@/lib/pricing";

export function Price({ price, compareAt, className }: { price: number; compareAt: number | null; className?: string }) {
    const reduced = isReduced({ price, compare_at_price: compareAt });
    return (
        <span className={cn("inline-flex flex-wrap items-baseline gap-x-2", className)}>
            <span className={cn("font-semibold", reduced && "text-ember")}>{formatCurrency(price)}</span>
            {reduced && <s className="text-[0.85em] text-sub"><span className="sr-only">was </span>{formatCurrency(compareAt!)}</s>}
        </span>
    );
}

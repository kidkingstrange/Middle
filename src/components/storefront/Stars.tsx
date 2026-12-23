import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({ value, className }: { value: number; className?: string }) {
    return (
        <span role="img" aria-label={`${value} out of 5`} className={cn("inline-flex gap-0.5", className)}>
            {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn("size-[1.1em]", n <= Math.round(value) ? "fill-plum text-plum" : "fill-line text-line")} strokeWidth={1} />)}
        </span>
    );
}

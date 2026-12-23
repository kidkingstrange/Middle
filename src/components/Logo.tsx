import { cn } from "@/lib/utils";

/** The dot sits in the middle of the word, because that is the name. */
export function Logo({ className }: { className?: string }) {
    return (
        <span className={cn("inline-flex items-center text-2xl font-semibold tracking-tight", className)} role="img" aria-label="Middle">
            mid<span className="mx-[0.12em] inline-block size-[0.26em] rounded-full bg-current" aria-hidden />dle
        </span>
    );
}

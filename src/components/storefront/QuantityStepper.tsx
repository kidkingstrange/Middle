import { Minus, Plus } from "lucide-react";

export function QuantityStepper({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) {
    const button = "flex size-11 items-center justify-center rounded-md hover:bg-mist disabled:opacity-30";
    return (
        <div className="inline-flex items-center rounded-md border border-input" role="group" aria-label={`Quantity of ${label}`}>
            <button type="button" className={button} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="One fewer"><Minus className="size-4" /></button>
            <span className="w-7 text-center" aria-live="polite">{value}</span>
            <button type="button" className={button} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="One more"><Plus className="size-4" /></button>
        </div>
    );
}

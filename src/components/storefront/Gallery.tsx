"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Photos sit side by side: swipe on a phone, pick a thumbnail anywhere. */
export function Gallery({ images, name }: { images: string[]; name: string }) {
    const [index, setIndex] = useState(0);
    const strip = useRef<HTMLDivElement>(null);
    const many = images.length > 1;

    if (!images.length) return <div className="flex aspect-square items-center justify-center bg-mist text-sub sm:rounded-md lg:aspect-[5/6]">Photo coming soon</div>;
    return (
        <div>
            <div className="relative">
                <div ref={strip} onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
                    tabIndex={many ? 0 : undefined} role={many ? "group" : undefined} aria-label={many ? `Photos of ${name}` : undefined}
                    className="scroll-strip flex aspect-square snap-x snap-mandatory bg-mist sm:rounded-md lg:aspect-[5/6]">
                    {images.map((src, i) => (
                        <div key={src} className="relative h-full w-full shrink-0 snap-center">
                            <Image src={src} alt={many ? `${name}, photo ${i + 1} of ${images.length}` : name} fill priority={i === 0} sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
                        </div>
                    ))}
                </div>
                {many && <span className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-1 text-sm sm:hidden" aria-hidden>{index + 1} / {images.length}</span>}
            </div>
            {many && (
                <div className="scroll-strip mt-3 flex gap-3 px-4 pb-1 max-sm:hidden sm:px-0">
                    {images.map((src, i) => (
                        <button key={src} type="button" onClick={() => strip.current?.scrollTo({ left: i * strip.current.clientWidth, behavior: "smooth" })} aria-label={`Photo ${i + 1} of ${images.length}`} aria-pressed={i === index}
                            className={cn("relative size-20 shrink-0 overflow-hidden rounded-sm border-2", i === index ? "border-plum" : "border-transparent")}>
                            <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

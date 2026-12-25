"use client";
import { useId, useState } from "react";
import { Plus as PlusIcon } from "lucide-react";
import { cn } from "../lib/cn";

export interface FAQItem {
    /** The question heading. */
    question: string;
    /** The answer content (revealed when expanded). */
    answer: React.ReactNode;
}

export interface FAQProps {
    /** The questions to render. The host app supplies (and translates) these. */
    items: FAQItem[];
    /** Which item starts expanded (default: first). Pass null for all collapsed. */
    defaultOpenIndex?: number | null;
}

/** Accordion list of questions where one item expands at a time. */
export function FAQ({ items, defaultOpenIndex = 0 }: FAQProps) {
    const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);
    const id = useId();

    return (
        <div className="mx-auto max-w-3xl divide-y divide-hairline overflow-hidden rounded-2xl border border-border bg-card">
            {items.map((faq, i) => {
                const open = openIndex === i;
                return (
                    <div key={i}>
                        <button
                            type="button"
                            onClick={() => setOpenIndex(open ? null : i)}
                            aria-expanded={open}
                            aria-controls={`${id}-${i}`}
                            className="flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset"
                        >
                            <span className="min-w-0 flex-1 break-words text-sm font-medium text-foreground">{faq.question}</span>
                            <PlusIcon aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none", open && "rotate-45")} />
                        </button>

                        <div id={`${id}-${i}`} className="motion-collapse" data-open={open} inert={!open}>
                            <div>
                                <div className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{faq.answer}</div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

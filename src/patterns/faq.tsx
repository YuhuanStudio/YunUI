"use client";
import { useId, useRef, useState } from "react";
import { accordionAnswer, accordionAnswerInk, accordionBox, accordionHeading, accordionRow } from "../primitives/accordion-look";
import { Chevron } from "../primitives/parts";
import { cn } from "../lib/cn";
import { rovingIndex } from "../lib/roving";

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

/** Accordion list of questions where one item expands at a time. Shut answers stay in the page. */
export function FAQ({ items, defaultOpenIndex = 0 }: FAQProps) {
    const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);
    const id = useId();
    const questions = useRef<(HTMLButtonElement | null)[]>([]);

    return (
        <div className={cn("mx-auto max-w-3xl", accordionBox)}>
            {items.map((faq, i) => {
                const open = openIndex === i;
                return (
                    <div key={i}>
                        <h3 className={accordionHeading}>
                            {/* design-ok: accordionRow carries focus-ring-inset */}
                            <button
                                ref={(el) => {
                                    questions.current[i] = el;
                                }}
                                type="button"
                                id={`${id}-question-${i}`}
                                onClick={() => setOpenIndex(open ? null : i)}
                                onKeyDown={(e) => {
                                    const to = rovingIndex(e.key, i, items.length, "vertical");
                                    if (to === null) return;
                                    e.preventDefault();
                                    questions.current[to]?.focus();
                                }}
                                aria-expanded={open}
                                aria-controls={`${id}-${i}`}
                                className={cn(accordionRow, "gap-3")}
                            >
                                <span className="flex-1 break-words text-foreground">{faq.question}</span>
                                <Chevron open={open} />
                            </button>
                        </h3>
                        <div id={`${id}-${i}`} role="region" aria-labelledby={`${id}-question-${i}`} className="motion-collapse" data-open={open} inert={!open}>
                            <div>
                                <div className={cn(accordionAnswerInk, accordionAnswer)}>{faq.answer}</div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

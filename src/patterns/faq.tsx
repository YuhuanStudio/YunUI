"use client";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../primitives/accordion";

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
    return (
        <Accordion type="single" collapsible defaultValue={defaultOpenIndex === null ? undefined : String(defaultOpenIndex)} className="mx-auto max-w-3xl">
            {items.map((faq, i) => (
                <AccordionItem key={i} value={String(i)}>
                    <AccordionTrigger className="gap-3">
                        <span className="flex-1 break-words text-foreground">{faq.question}</span>
                    </AccordionTrigger>
                    <AccordionContent keepMounted>{faq.answer}</AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    );
}

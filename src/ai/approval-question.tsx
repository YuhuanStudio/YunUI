"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { isComposingKey } from "../lib/composing";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { ArrowRight, X } from "lucide-react";
import { Button, Checkbox, RadioGroup, RadioGroupItem } from "../primitives";
import { fieldClass, IconAction } from "../primitives/parts";
import { cn } from "../lib/cn";

/** A stable-id answer choice in a host-owned questionnaire. */
export interface ApprovalQuestionOption {
    id: string;
    label: ReactNode;
    detail?: ReactNode;
    disabled?: boolean;
}

export interface ApprovalQuestionOtherOption {
    /** Stable ID stored in `optionIds`; do not use the option's array index. */
    id: string;
    label: ReactNode;
    placeholder?: string;
}

/** Data for one question. This collects answers; it does not authorize a tool action. */
export interface ApprovalQuestionData {
    id: string;
    title: string;
    message?: ReactNode;
    type: "single" | "multiple";
    options: readonly ApprovalQuestionOption[];
    other?: ApprovalQuestionOtherOption;
    required?: boolean;
    /** An optional free-text field under the choices; stored in the answer's `notes`. */
    notes?: boolean | { label?: string; placeholder?: string };
}

export interface ApprovalQuestionAnswer {
    optionIds: readonly string[];
    otherText?: string;
    notes?: string;
}

export type ApprovalQuestionAnswers = Readonly<Record<string, ApprovalQuestionAnswer>>;

export interface ApprovalQuestionLabels {
    dismiss?: string;
    back?: string;
    next?: string;
    skip?: string;
    submit?: string;
    submitting?: string;
    otherPlaceholder?: string;
    progress?: (current: number, total: number) => string;
    notes?: string;
    /** Name of a page mark. */
    page?: (number: number, title: string) => string;
    /** The line of a lapsed request. Defaults "Expired · nobody answered in time", "Timed out · the agent went on without it", "Failed · it did not go through". */
    lapsed?: Partial<Record<"expired" | "timedout" | "failed", string>>;
    /** The one way on. Defaults "Ask again", "Resume", "Retry". */
    wayOn?: Partial<Record<"expired" | "timedout" | "failed", string>>;
    /** Name of the row of page marks. */
    pages?: string;
}

export interface ApprovalQuestionProps {
    questions: readonly ApprovalQuestionData[];
    /** The host controls which stable question ID is visible. */
    activeQuestionId: string;
    /** Controlled answers keyed by stable question ID, containing stable option IDs. */
    answers: ApprovalQuestionAnswers;
    onAnswersChange: (answers: ApprovalQuestionAnswers) => void;
    onActiveQuestionChange?: (id: string) => void;
    onSkip?: (questionId: string) => void;
    onSubmit?: (answers: ApprovalQuestionAnswers) => void;
    /** Requests dismissal; the host decides whether to hide or cancel this question. */
    onDismiss?: () => void;
    /** Host-controlled request in flight; choices and navigation are disabled until it changes. */
    submitting?: boolean;
    /** Numbered marks under the question that jump to any of them. */
    pageMarks?: boolean;
    /** Offers Submit on every question, once all required ones are answered. */
    canSubmitAnytime?: boolean;
    /** Keys 1-9 choose the answers, in the order drawn, while focus is in the card and not in a field. @defaultValue false */
    numberKeys?: boolean;
    /** Draws each answer's number (and turns the number keys on). @defaultValue false */
    keyHints?: boolean;
    /** At the start of the foot, after Back: a link, a note, a control of the host's. */
    footer?: ReactNode;
    /** Host-controlled read-only state. */
    disabled?: boolean;
    /** Nobody answered in time, the agent went on, or the answers did not go through: they are kept, and `onAskAgain` is the one way on. */
    lapsed?: "expired" | "timedout" | "failed";
    onAskAgain?: () => void;
    labels?: ApprovalQuestionLabels;
    className?: string;
}

const LAPSED = {
    expired: ["Expired · nobody answered in time", "Ask again"],
    timedout: ["Timed out · the agent went on without it", "Resume"],
    failed: ["Failed · it did not go through", "Retry"],
} as const;

const DEFAULT_LABELS: Required<Omit<ApprovalQuestionLabels, "progress" | "page" | "pages" | "notes" | "lapsed" | "wayOn">> = {
    dismiss: "Dismiss questions",
    back: "Back",
    next: "Next",
    skip: "Skip",
    submit: "Submit answers",
    submitting: "Submitting…",
    otherPlaceholder: "Something else…",
};

/** How long a single choice is seen as chosen before the next question takes its place. */
const ADVANCE_AFTER_MS = 350;

function domPart(value: string) {
    return Array.from(value, (character) => character.codePointAt(0)?.toString(16) ?? "0").join("-") || "empty";
}

/** Controlled, explicit-step questionnaire adapted from Beautiful UI ApprovalCard's
 * question/choice interaction (commit 44a274e598395ab61e7c96c26fda2758780253b7,
 * components/primitives/ApprovalCard.tsx, MIT). It deliberately uses stable host
 * IDs rather than array indexes, and a questionnaire submit never approves or
 * executes a tool. Upstream MIT attribution is preserved in
 * `licenses/beautiful-ui-MIT.txt`.
 */
export function ApprovalQuestion({
    questions,
    activeQuestionId,
    answers,
    onAnswersChange,
    onActiveQuestionChange,
    onSkip,
    onSubmit,
    onDismiss,
    submitting = false,
    disabled = false,
    pageMarks = false,
    canSubmitAnytime = false,
    numberKeys = false,
    keyHints = false,
    footer,
    labels,
    className,
    lapsed,
    onAskAgain,
}: ApprovalQuestionProps) {
    const generatedId = useId();
    const questionIndex = questions.findIndex((question) => question.id === activeQuestionId);
    const question = questions[questionIndex];
    const root = useRef<HTMLElement>(null);
    // The choice just made, shown as chosen until the next question comes.
    const [confirming, setConfirming] = useState<string>();
    const advance = useRef<ReturnType<typeof setTimeout>>(undefined);
    const arrowed = useRef(false);
    const refocus = useRef(false);
    // "Other" was just chosen: the field it opens takes the typing, once the host has drawn it.
    const wantOther = useRef(false);
    useIsomorphicLayoutEffect(() => {
        if (!wantOther.current) return;
        const field = root.current?.querySelector<HTMLInputElement>("[data-other-field]");
        if (!field) return;
        wantOther.current = false;
        field.focus();
    });
    useEffect(() => {
        setConfirming(undefined);
        if (refocus.current) root.current?.querySelector<HTMLElement>("fieldset [role=radio], fieldset [role=checkbox]")?.focus({ preventScroll: true });
        refocus.current = false;
        return () => clearTimeout(advance.current);
    }, [activeQuestionId]);
    if (!question) return null;

    const copy = {
        dismiss: labels?.dismiss ?? DEFAULT_LABELS.dismiss,
        back: labels?.back ?? DEFAULT_LABELS.back,
        next: labels?.next ?? DEFAULT_LABELS.next,
        skip: labels?.skip ?? DEFAULT_LABELS.skip,
        submit: labels?.submit ?? DEFAULT_LABELS.submit,
        submitting: labels?.submitting ?? DEFAULT_LABELS.submitting,
        otherPlaceholder: labels?.otherPlaceholder ?? DEFAULT_LABELS.otherPlaceholder,
    };
    const answer = answers[question.id] ?? { optionIds: [] };
    const answered = (item: ApprovalQuestionData) => {
        const given = answers[item.id];
        if (!given) return false;
        return given.optionIds.some((id) => item.options.some((option) => option.id === id && !option.disabled))
            || Boolean(item.other && given.optionIds.includes(item.other.id) && given.otherText?.trim());
    };
    const complete = (item: ApprovalQuestionData) => item.required === false || answered(item);
    const canContinue = complete(question);
    const isLast = questionIndex === questions.length - 1;

    const updateAnswer = (next: ApprovalQuestionAnswer) => {
        onAnswersChange({ ...answers, [question.id]: next });
    };
    const toggleOption = (optionId: string) => {
        const option = question.options.find((item) => item.id === optionId);
        const isOtherOption = question.other?.id === optionId;
        if ((!option && !isOtherOption) || option?.disabled) return;
        const current = answer.optionIds;
        const selected = current.includes(optionId);
        // (passing over it with the arrow keys also selects, and must not leave the list)
        if (isOtherOption && !arrowed.current && (question.type === "single" || !selected)) wantOther.current = true;
        const optionIds = question.type === "single"
            ? [optionId]
            : selected ? current.filter((id) => id !== optionId) : [...current, optionId];
        updateAnswer({
            ...answer,
            optionIds,
            ...(question.type === "single" && question.other && optionId !== question.other.id ? { otherText: "" } : {}),
        });
    };
    const continueQuestion = () => {
        if (!canContinue) return;
        if (isLast) {
            onSubmit?.(answers);
            return;
        }
        if (onActiveQuestionChange) onActiveQuestionChange(questions[questionIndex + 1].id);
    };

    const locked = disabled || submitting || Boolean(lapsed);
    const single = question.type === "single";
    // One press answers a plain single choice, so it goes on by itself. Never from the last question (that would send),
    // and not where there is still something to write.
    const goesOn = single && !isLast && Boolean(onActiveQuestionChange) && !question.notes;
    // Pressed (or Space, or Enter), not merely passed over with the arrow keys, which also selects.
    const choose = (optionId: string) => {
        clearTimeout(advance.current);
        setConfirming(undefined);
        if (!goesOn || locked || arrowed.current || optionId === question.other?.id) return;
        setConfirming(optionId);
        advance.current = setTimeout(() => {
            refocus.current = Boolean(root.current?.contains(document.activeElement));
            onActiveQuestionChange?.(questions[questionIndex + 1].id);
        }, ADVANCE_AFTER_MS);
    };
    const keys = numberKeys || keyHints;
    const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (locked || event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing || !/^[1-9]$/.test(event.key)) return;
        if ((event.target as HTMLElement).closest("input:not([type=radio]):not([type=checkbox]), textarea, select, [contenteditable]:not([contenteditable=false])")) return;
        const ids = [...question.options.map((option) => option.id), ...(question.other ? [question.other.id] : [])];
        const id = ids[Number(event.key) - 1];
        const option = question.options.find((item) => item.id === id);
        if (id === undefined || option?.disabled) return;
        event.preventDefault();
        arrowed.current = false;
        toggleOption(id);
        if (single) choose(id);
    };

    // Enter in the field goes on as the button would; Cmd or Ctrl+Enter sends, once everything required is answered.
    const sendKey = (event: KeyboardEvent, plain: boolean) => {
        const command = event.metaKey || event.ctrlKey;
        if (event.key !== "Enter" || isComposingKey(event) || event.shiftKey || event.altKey || !(plain || command)) return;
        event.preventDefault();
        if (locked || event.repeat) return;
        clearTimeout(advance.current);
        if (command && onSubmit && questions.every(complete)) onSubmit(answers);
        else continueQuestion();
    };

    // Both kinds read as the same rows; the radio or checkbox is the only mark of a chosen one.
    const rows = [
        ...question.options.map((option) => ({ ...option, other: false })),
        ...(question.other ? [{ id: question.other.id, label: question.other.label, detail: undefined, disabled: false, other: true }] : []),
    ].map((option, position) => {
        const checked = answer.optionIds.includes(option.id);
        const off = locked || option.disabled;
        const inputId = `${generatedId}-${domPart(question.id)}-${domPart(option.id)}`;
        const labelId = `${inputId}-label`;
        const placeholder = question.other?.placeholder ?? copy.otherPlaceholder;
        // Chosen, "Other" is the place where it is written: the row becomes the field.
        const writes = option.other && checked;
        const mark = single
            ? <RadioGroupItem id={inputId} value={option.id} disabled={off} aria-labelledby={labelId} className="mt-0.5" onClick={() => choose(option.id)} onKeyDown={(event) => { if (event.key !== "Enter") return; arrowed.current = false; if (option.other) wantOther.current = true; if (!checked) toggleOption(option.id); choose(option.id); }} />
            : <Checkbox id={inputId} checked={checked} disabled={off} onCheckedChange={() => toggleOption(option.id)} aria-labelledby={labelId} className="mt-0.5" />;
        const number = keyHints && position < 9 ? <kbd aria-hidden className="mt-0.5 shrink-0 font-mono text-2xs text-muted-foreground">{position + 1}</kbd> : null;
        if (writes) {
            return (
                <div key={option.id} className={cn("flex min-h-8 items-start gap-2 rounded-xl bg-hover px-2 py-1.5 field-focus-within", off && "opacity-50")}>
                    {mark}
                    <span id={labelId} className="sr-only">{option.label}</span>
                    <input
                        data-other-field=""
                        onKeyDown={(event) => sendKey(event, true)}
                        value={answer.otherText ?? ""}
                        disabled={locked}
                        onChange={(event) => updateAnswer({ ...answer, otherText: event.target.value })}
                        placeholder={placeholder}
                        aria-label={placeholder}
                        // 16px below `md`, or iOS zooms on focus; the line keeps the row's height
                        className="h-5 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:text-ui"
                    />
                    {number}
                </div>
            );
        }
        return (
            <div key={option.id} data-confirming={confirming === option.id || undefined} className={cn("rounded-xl transition-colors", !off && "hover:bg-hover", confirming === option.id && "bg-selected hover:bg-selected")}>
                <label htmlFor={inputId} className={cn("flex min-h-8 cursor-pointer items-start gap-2 px-2 py-1.5", off && "cursor-not-allowed opacity-50")}>
                    {mark}
                    <span id={labelId} className="min-w-0 flex-1 break-words text-ui text-foreground">
                        <span className="block">{option.label}</span>
                        {option.detail != null ? <span className="block text-xs text-muted-foreground">{option.detail}</span> : null}
                    </span>
                    {number}
                </label>
            </div>
        );
    });

    const showBack = questionIndex > 0 && Boolean(onActiveQuestionChange);
    const showSkip = Boolean(onSkip);
    const showSubmitEarly = !confirming && canSubmitAnytime && !isLast && Boolean(onSubmit) && questions.every(complete);
    // Where choosing goes on by itself, Next is only for an answer that is already there (come back to, or arrowed to).
    const showNext = !goesOn || (canContinue && !confirming);

    // In the place of "Question 1 of 2": it says where you are and takes you elsewhere.
    const marks = pageMarks && questions.length > 1 ? (
                <nav aria-label={labels?.pages ?? "Questions"} className="-ml-1.5 mb-1 flex flex-wrap gap-0.5">
                    {questions.map((item, index) => (
                        <button
                            key={item.id}
                            type="button"
                            aria-current={index === questionIndex ? "step" : undefined}
                            aria-label={labels?.page?.(index + 1, item.title) ?? `Question ${index + 1}: ${item.title}`}
                            title={item.title}
                            data-answered={answered(item) || undefined}
                            disabled={locked || !onActiveQuestionChange}
                            onClick={() => onActiveQuestionChange?.(item.id)}
                            className={cn(
                                "inline-flex size-6 items-center justify-center rounded-full text-2xs font-medium tabular-nums text-muted-foreground hover:bg-hover disabled:pointer-events-none focus-ring",
                                answered(item) && "border border-edge text-foreground",
                                index === questionIndex && "bg-selected text-foreground",
                            )}
                        >
                            {index + 1}
                        </button>
                    ))}
                </nav>
    ) : null;

    return (
        // Focusable so a press on its text puts the number keys in reach.
        <section ref={root} tabIndex={keys ? -1 : undefined} onKeyDown={keys ? onKeyDown : undefined} data-yunui="approval-question" className={cn("w-full max-w-md rounded-2xl border border-border bg-card p-4 shadow-none", keys && "focus-ring-inset", className)} aria-labelledby={`${generatedId}-title`} aria-busy={submitting || undefined}>
            <div className="mb-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    {marks}
                    <div aria-live="polite" aria-atomic="true">
                        <p className={cn("m-0 mb-1 text-xs tabular-nums text-muted-foreground", marks && "sr-only")}>{labels?.progress?.(questionIndex + 1, questions.length) ?? `Question ${questionIndex + 1} of ${questions.length}`}</p>
                        <h3 id={`${generatedId}-title`} className="m-0 break-words text-sm font-semibold text-foreground">{question.title}</h3>
                    </div>
                    {question.message != null ? <div className="mt-1 text-xs text-muted-foreground">{question.message}</div> : null}
                </div>
                {onDismiss ? <IconAction label={copy.dismiss} disabled={locked} onClick={onDismiss}><X aria-hidden /></IconAction> : null}
            </div>

            <fieldset
                className="m-0 -mx-2 min-w-0 border-0 p-0"
                aria-labelledby={`${generatedId}-title`}
                onKeyDownCapture={(event) => { arrowed.current = event.key.startsWith("Arrow"); }}
                onPointerDownCapture={() => { arrowed.current = false; }}
            >
                <legend className="sr-only">{question.title}</legend>
                {single ? (
                    <RadioGroup
                        value={answer.optionIds.find((id) => id === question.other?.id || question.options.some((option) => option.id === id)) ?? ""}
                        onValueChange={toggleOption}
                        disabled={locked}
                        orientation="vertical"
                        className="gap-0"
                    >
                        {rows}
                    </RadioGroup>
                ) : (
                    <div className="flex flex-col">{rows}</div>
                )}
            </fieldset>

            {question.notes ? (
                <label className="mt-2 block text-xs text-muted-foreground">
                    {(typeof question.notes === "object" ? question.notes.label : undefined) ?? labels?.notes ?? "Notes (optional)"}
                    <textarea
                        rows={2}
                        value={answer.notes ?? ""}
                        disabled={locked}
                        placeholder={typeof question.notes === "object" ? question.notes.placeholder : undefined}
                        onChange={(event) => updateAnswer({ ...answer, notes: event.target.value })}
                        onKeyDown={(event) => sendKey(event, false)}
                        className={cn(fieldClass({ size: "sm" }), "mt-1 block h-auto min-h-14 resize-none rounded-2xl py-2 text-base text-foreground md:text-xs")}
                    />
                </label>
            ) : null}

            {lapsed ? (
                <div data-yunui="approval-question-lapsed" data-state={lapsed} className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p role="status" className="m-0 min-w-0 text-xs text-muted-foreground">{labels?.lapsed?.[lapsed] ?? LAPSED[lapsed][0]}</p>
                    {onAskAgain ? <Button type="button" variant="secondary" size="sm" onClick={onAskAgain}>{labels?.wayOn?.[lapsed] ?? LAPSED[lapsed][1]}</Button> : null}
                </div>
            ) : showBack || showSkip || showSubmitEarly || showNext || footer != null ? (
                // Only what can be used is drawn. Ghost buttons hang out by their padding, so their words keep the column.
                <div className="mt-3 flex flex-wrap items-center justify-end gap-x-1 gap-y-2">
                    {showBack ? (
                        <Button type="button" variant="ghost" size="sm" disabled={locked} onClick={() => onActiveQuestionChange?.(questions[questionIndex - 1].id)} className="-ml-3.5">
                            {copy.back}
                        </Button>
                    ) : null}
                    {/* Takes what the actions leave, so they stay at the end. */}
                    <div data-yunui="approval-question-footer" className="mr-auto min-w-0 text-xs text-muted-foreground">{footer}</div>
                    {showSkip ? (
                        <Button type="button" variant="ghost" size="sm" disabled={locked} onClick={() => onSkip?.(question.id)}>
                            {copy.skip}
                        </Button>
                    ) : null}
                    {showSubmitEarly ? (
                        <Button type="button" variant="ghost" size="sm" disabled={locked} onClick={() => onSubmit?.(answers)}>
                            {submitting ? copy.submitting : copy.submit}
                        </Button>
                    ) : null}
                    {showNext ? (
                        <Button type="button" variant="primary" size="sm" disabled={locked || !canContinue || (isLast ? !onSubmit : !onActiveQuestionChange)} onClick={() => { clearTimeout(advance.current); continueQuestion(); }}>
                            {isLast ? (submitting ? copy.submitting : copy.submit) : copy.next}
                            {!isLast ? <ArrowRight aria-hidden className="size-3.5" /> : null}
                        </Button>
                    ) : null}
                </div>
            ) : null}
        </section>
    );
}

export default ApprovalQuestion;

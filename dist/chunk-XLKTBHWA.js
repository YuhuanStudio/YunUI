"use client";
import { RadioGroupItem, RadioGroup } from './chunk-6KLKAS25.js';
import { Checkbox } from './chunk-PFHKKATY.js';
import { Button } from './chunk-BCXDJIQM.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { IconAction, fieldClass } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useIsomorphicLayoutEffect } from './chunk-DTKNU54Y.js';
import { useId, useRef, useState, useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var LAPSED = {
  expired: ["Expired \xB7 nobody answered in time", "Ask again"],
  timedout: ["Timed out \xB7 the agent went on without it", "Resume"],
  failed: ["Failed \xB7 it did not go through", "Retry"]
};
var DEFAULT_LABELS = {
  dismiss: "Dismiss questions",
  back: "Back",
  next: "Next",
  skip: "Skip",
  submit: "Submit answers",
  submitting: "Submitting\u2026",
  otherPlaceholder: "Something else\u2026"
};
var ADVANCE_AFTER_MS = 350;
function domPart(value) {
  return Array.from(value, (character) => character.codePointAt(0)?.toString(16) ?? "0").join("-") || "empty";
}
function ApprovalQuestion({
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
  onAskAgain
}) {
  const generatedId = useId();
  const questionIndex = questions.findIndex((question2) => question2.id === activeQuestionId);
  const question = questions[questionIndex];
  const root = useRef(null);
  const [confirming, setConfirming] = useState();
  const advance = useRef(void 0);
  const arrowed = useRef(false);
  const refocus = useRef(false);
  const wantOther = useRef(false);
  useIsomorphicLayoutEffect(() => {
    if (!wantOther.current) return;
    const field = root.current?.querySelector("[data-other-field]");
    if (!field) return;
    wantOther.current = false;
    field.focus();
  });
  useEffect(() => {
    setConfirming(void 0);
    if (refocus.current) root.current?.querySelector("fieldset [role=radio], fieldset [role=checkbox]")?.focus({ preventScroll: true });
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
    otherPlaceholder: labels?.otherPlaceholder ?? DEFAULT_LABELS.otherPlaceholder
  };
  const answer = answers[question.id] ?? { optionIds: [] };
  const answered = (item) => {
    const given = answers[item.id];
    if (!given) return false;
    return given.optionIds.some((id) => item.options.some((option) => option.id === id && !option.disabled)) || Boolean(item.other && given.optionIds.includes(item.other.id) && given.otherText?.trim());
  };
  const complete = (item) => item.required === false || answered(item);
  const canContinue = complete(question);
  const isLast = questionIndex === questions.length - 1;
  const updateAnswer = (next) => {
    onAnswersChange({ ...answers, [question.id]: next });
  };
  const toggleOption = (optionId) => {
    const option = question.options.find((item) => item.id === optionId);
    const isOtherOption = question.other?.id === optionId;
    if (!option && !isOtherOption || option?.disabled) return;
    const current = answer.optionIds;
    const selected = current.includes(optionId);
    if (isOtherOption && !arrowed.current && (question.type === "single" || !selected)) wantOther.current = true;
    const optionIds = question.type === "single" ? [optionId] : selected ? current.filter((id) => id !== optionId) : [...current, optionId];
    updateAnswer({
      ...answer,
      optionIds,
      ...question.type === "single" && question.other && optionId !== question.other.id ? { otherText: "" } : {}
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
  const goesOn = single && !isLast && Boolean(onActiveQuestionChange) && !question.notes;
  const choose = (optionId) => {
    clearTimeout(advance.current);
    setConfirming(void 0);
    if (!goesOn || locked || arrowed.current || optionId === question.other?.id) return;
    setConfirming(optionId);
    advance.current = setTimeout(() => {
      refocus.current = Boolean(root.current?.contains(document.activeElement));
      onActiveQuestionChange?.(questions[questionIndex + 1].id);
    }, ADVANCE_AFTER_MS);
  };
  const keys = numberKeys || keyHints;
  const onKeyDown = (event) => {
    if (locked || event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing || !/^[1-9]$/.test(event.key)) return;
    if (event.target.closest("input:not([type=radio]):not([type=checkbox]), textarea, select, [contenteditable]:not([contenteditable=false])")) return;
    const ids = [...question.options.map((option2) => option2.id), ...question.other ? [question.other.id] : []];
    const id = ids[Number(event.key) - 1];
    const option = question.options.find((item) => item.id === id);
    if (id === void 0 || option?.disabled) return;
    event.preventDefault();
    arrowed.current = false;
    toggleOption(id);
    if (single) choose(id);
  };
  const sendKey = (event, plain) => {
    const command = event.metaKey || event.ctrlKey;
    if (event.key !== "Enter" || isComposingKey(event) || event.shiftKey || event.altKey || !(plain || command)) return;
    event.preventDefault();
    if (locked || event.repeat) return;
    clearTimeout(advance.current);
    if (command && onSubmit && questions.every(complete)) onSubmit(answers);
    else continueQuestion();
  };
  const rows = [
    ...question.options.map((option) => ({ ...option, other: false })),
    ...question.other ? [{ id: question.other.id, label: question.other.label, detail: void 0, disabled: false, other: true }] : []
  ].map((option, position) => {
    const checked = answer.optionIds.includes(option.id);
    const off = locked || option.disabled;
    const inputId = `${generatedId}-${domPart(question.id)}-${domPart(option.id)}`;
    const labelId = `${inputId}-label`;
    const placeholder = question.other?.placeholder ?? copy.otherPlaceholder;
    const writes = option.other && checked;
    const mark = single ? /* @__PURE__ */ jsx(RadioGroupItem, { id: inputId, value: option.id, disabled: off, "aria-labelledby": labelId, className: "mt-0.5", onClick: () => choose(option.id), onKeyDown: (event) => {
      if (event.key !== "Enter") return;
      arrowed.current = false;
      if (option.other) wantOther.current = true;
      if (!checked) toggleOption(option.id);
      choose(option.id);
    } }) : /* @__PURE__ */ jsx(Checkbox, { id: inputId, checked, disabled: off, onCheckedChange: () => toggleOption(option.id), "aria-labelledby": labelId, className: "mt-0.5" });
    const number = keyHints && position < 9 ? /* @__PURE__ */ jsx("kbd", { "aria-hidden": true, className: "mt-0.5 shrink-0 font-mono text-2xs text-muted-foreground", children: position + 1 }) : null;
    if (writes) {
      return /* @__PURE__ */ jsxs("div", { className: cn("flex min-h-8 items-start gap-2 rounded-xl bg-hover px-2 py-1.5 field-focus-within", off && "opacity-50"), children: [
        mark,
        /* @__PURE__ */ jsx("span", { id: labelId, className: "sr-only", children: option.label }),
        /* @__PURE__ */ jsx(
          "input",
          {
            "data-other-field": "",
            onKeyDown: (event) => sendKey(event, true),
            value: answer.otherText ?? "",
            disabled: locked,
            onChange: (event) => updateAnswer({ ...answer, otherText: event.target.value }),
            placeholder,
            "aria-label": placeholder,
            className: "h-5 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:text-ui"
          }
        ),
        number
      ] }, option.id);
    }
    return /* @__PURE__ */ jsx("div", { "data-confirming": confirming === option.id || void 0, className: cn("rounded-xl transition-colors", !off && "hover:bg-hover", confirming === option.id && "bg-selected hover:bg-selected"), children: /* @__PURE__ */ jsxs("label", { htmlFor: inputId, className: cn("flex min-h-8 cursor-pointer items-start gap-2 px-2 py-1.5", off && "cursor-not-allowed opacity-50"), children: [
      mark,
      /* @__PURE__ */ jsxs("span", { id: labelId, className: "min-w-0 flex-1 break-words text-ui text-foreground", children: [
        /* @__PURE__ */ jsx("span", { className: "block", children: option.label }),
        option.detail != null ? /* @__PURE__ */ jsx("span", { className: "block text-xs text-muted-foreground", children: option.detail }) : null
      ] }),
      number
    ] }) }, option.id);
  });
  const showBack = questionIndex > 0 && Boolean(onActiveQuestionChange);
  const showSkip = Boolean(onSkip);
  const showSubmitEarly = !confirming && canSubmitAnytime && !isLast && Boolean(onSubmit) && questions.every(complete);
  const showNext = !goesOn || canContinue && !confirming;
  const marks = pageMarks && questions.length > 1 ? /* @__PURE__ */ jsx("nav", { "aria-label": labels?.pages ?? "Questions", className: "-ml-1.5 mb-1 flex flex-wrap gap-0.5", children: questions.map((item, index) => /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      "aria-current": index === questionIndex ? "step" : void 0,
      "aria-label": labels?.page?.(index + 1, item.title) ?? `Question ${index + 1}: ${item.title}`,
      title: item.title,
      "data-answered": answered(item) || void 0,
      disabled: locked || !onActiveQuestionChange,
      onClick: () => onActiveQuestionChange?.(item.id),
      className: cn(
        "inline-flex size-6 items-center justify-center rounded-full text-2xs font-medium tabular-nums text-muted-foreground hover:bg-hover disabled:pointer-events-none focus-ring",
        answered(item) && "border border-edge text-foreground",
        index === questionIndex && "bg-selected text-foreground"
      ),
      children: index + 1
    },
    item.id
  )) }) : null;
  return (
    // Focusable so a press on its text puts the number keys in reach.
    /* @__PURE__ */ jsxs("section", { ref: root, tabIndex: keys ? -1 : void 0, onKeyDown: keys ? onKeyDown : void 0, "data-yunui": "approval-question", className: cn("w-full max-w-md rounded-2xl border border-border bg-card p-4 shadow-none", keys && "focus-ring-inset", className), "aria-labelledby": `${generatedId}-title`, "aria-busy": submitting || void 0, children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-start justify-between gap-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
          marks,
          /* @__PURE__ */ jsxs("div", { "aria-live": "polite", "aria-atomic": "true", children: [
            /* @__PURE__ */ jsx("p", { className: cn("m-0 mb-1 text-xs tabular-nums text-muted-foreground", marks && "sr-only"), children: labels?.progress?.(questionIndex + 1, questions.length) ?? `Question ${questionIndex + 1} of ${questions.length}` }),
            /* @__PURE__ */ jsx("h3", { id: `${generatedId}-title`, className: "m-0 break-words text-sm font-semibold text-foreground", children: question.title })
          ] }),
          question.message != null ? /* @__PURE__ */ jsx("div", { className: "mt-1 text-xs text-muted-foreground", children: question.message }) : null
        ] }),
        onDismiss ? /* @__PURE__ */ jsx(IconAction, { label: copy.dismiss, disabled: locked, onClick: onDismiss, children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) }) : null
      ] }),
      /* @__PURE__ */ jsxs(
        "fieldset",
        {
          className: "m-0 -mx-2 min-w-0 border-0 p-0",
          "aria-labelledby": `${generatedId}-title`,
          onKeyDownCapture: (event) => {
            arrowed.current = event.key.startsWith("Arrow");
          },
          onPointerDownCapture: () => {
            arrowed.current = false;
          },
          children: [
            /* @__PURE__ */ jsx("legend", { className: "sr-only", children: question.title }),
            single ? /* @__PURE__ */ jsx(
              RadioGroup,
              {
                value: answer.optionIds.find((id) => id === question.other?.id || question.options.some((option) => option.id === id)) ?? "",
                onValueChange: toggleOption,
                disabled: locked,
                orientation: "vertical",
                className: "gap-0",
                children: rows
              }
            ) : /* @__PURE__ */ jsx("div", { className: "flex flex-col", children: rows })
          ]
        }
      ),
      question.notes ? /* @__PURE__ */ jsxs("label", { className: "mt-2 block text-xs text-muted-foreground", children: [
        (typeof question.notes === "object" ? question.notes.label : void 0) ?? labels?.notes ?? "Notes (optional)",
        /* @__PURE__ */ jsx(
          "textarea",
          {
            rows: 2,
            value: answer.notes ?? "",
            disabled: locked,
            placeholder: typeof question.notes === "object" ? question.notes.placeholder : void 0,
            onChange: (event) => updateAnswer({ ...answer, notes: event.target.value }),
            onKeyDown: (event) => sendKey(event, false),
            className: cn(fieldClass({ size: "sm" }), "mt-1 block h-auto min-h-14 resize-none rounded-2xl py-2 text-base text-foreground md:text-xs")
          }
        )
      ] }) : null,
      lapsed ? /* @__PURE__ */ jsxs("div", { "data-yunui": "approval-question-lapsed", "data-state": lapsed, className: "mt-3 flex flex-wrap items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsx("p", { role: "status", className: "m-0 min-w-0 text-xs text-muted-foreground", children: labels?.lapsed?.[lapsed] ?? LAPSED[lapsed][0] }),
        onAskAgain ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "secondary", size: "sm", onClick: onAskAgain, children: labels?.wayOn?.[lapsed] ?? LAPSED[lapsed][1] }) : null
      ] }) : showBack || showSkip || showSubmitEarly || showNext || footer != null ? (
        // Only what can be used is drawn. Ghost buttons hang out by their padding, so their words keep the column.
        /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap items-center justify-end gap-x-1 gap-y-2", children: [
          showBack ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "sm", disabled: locked, onClick: () => onActiveQuestionChange?.(questions[questionIndex - 1].id), className: "-ml-3.5", children: copy.back }) : null,
          /* @__PURE__ */ jsx("div", { "data-yunui": "approval-question-footer", className: "mr-auto min-w-0 text-xs text-muted-foreground", children: footer }),
          showSkip ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "sm", disabled: locked, onClick: () => onSkip?.(question.id), children: copy.skip }) : null,
          showSubmitEarly ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "sm", disabled: locked, onClick: () => onSubmit?.(answers), children: submitting ? copy.submitting : copy.submit }) : null,
          showNext ? /* @__PURE__ */ jsxs(Button, { type: "button", variant: "primary", size: "sm", disabled: locked || !canContinue || (isLast ? !onSubmit : !onActiveQuestionChange), onClick: () => {
            clearTimeout(advance.current);
            continueQuestion();
          }, children: [
            isLast ? submitting ? copy.submitting : copy.submit : copy.next,
            !isLast ? /* @__PURE__ */ jsx(ArrowRight, { "aria-hidden": true, className: "size-3.5" }) : null
          ] }) : null
        ] })
      ) : null
    ] })
  );
}
var approval_question_default = ApprovalQuestion;

export { ApprovalQuestion, approval_question_default };
//# sourceMappingURL=chunk-XLKTBHWA.js.map
//# sourceMappingURL=chunk-XLKTBHWA.js.map
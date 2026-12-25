"use client";
import { RadioGroup, RadioGroupItem } from './chunk-QIRW4LEZ.js';
import { Checkbox } from './chunk-LRGXNVPD.js';
import { Button } from './chunk-EYNCFHRI.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useId } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  dismiss: "Dismiss questions",
  back: "Back",
  next: "Next",
  skip: "Skip",
  submit: "Submit answers",
  submitting: "Submitting\u2026",
  otherPlaceholder: "Something else\u2026"
};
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
  labels,
  className
}) {
  const generatedId = useId();
  const questionIndex = questions.findIndex((question2) => question2.id === activeQuestionId);
  const question = questions[questionIndex];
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
  const hasSelection = answer.optionIds.some(
    (id) => question.options.some((option) => option.id === id && !option.disabled)
  );
  const hasOtherText = Boolean(question.other && answer.optionIds.includes(question.other.id) && answer.otherText?.trim());
  const canContinue = question.required === false || hasSelection || hasOtherText;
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
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "approval-question", className: cn("w-full max-w-md rounded-xl border border-border/70 bg-card p-3.5 shadow-none", className), "aria-labelledby": `${generatedId}-title`, "aria-busy": submitting || void 0, children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-2.5 flex items-start justify-between gap-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsxs("div", { "aria-live": "polite", "aria-atomic": "true", children: [
          /* @__PURE__ */ jsx("p", { className: "mb-1 text-xs text-muted-foreground", children: labels?.progress?.(questionIndex + 1, questions.length) ?? `Question ${questionIndex + 1} of ${questions.length}` }),
          /* @__PURE__ */ jsx("h3", { id: `${generatedId}-title`, className: "text-sm font-semibold text-foreground", children: question.title })
        ] }),
        question.message != null ? /* @__PURE__ */ jsx("div", { className: "mt-1 text-xs text-muted-foreground", children: question.message }) : null
      ] }),
      onDismiss ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "icon", className: "h-6 w-6 shrink-0 text-muted-foreground hover:text-(--text-primary) active:text-(--text-primary)", disabled: disabled || submitting, onClick: onDismiss, "aria-label": copy.dismiss, children: /* @__PURE__ */ jsx(X, { "aria-hidden": true, className: "h-3.5 w-3.5" }) }) : null
    ] }),
    /* @__PURE__ */ jsxs("fieldset", { className: "min-w-0", "aria-labelledby": `${generatedId}-title`, children: [
      /* @__PURE__ */ jsx("legend", { className: "sr-only", children: question.title }),
      question.type === "single" ? /* @__PURE__ */ jsxs(
        RadioGroup,
        {
          value: answer.optionIds.find((id) => id === question.other?.id || question.options.some((option) => option.id === id)) ?? "",
          onValueChange: toggleOption,
          disabled: disabled || submitting,
          orientation: "vertical",
          className: "gap-0",
          children: [
            question.options.map((option) => {
              const checked = answer.optionIds.includes(option.id);
              const inputId = `${generatedId}-${domPart(question.id)}-${domPart(option.id)}`;
              const labelId = `${inputId}-label`;
              return /* @__PURE__ */ jsx("div", { className: cn("transition-colors", checked && "bg-muted/50", !option.disabled && !disabled && !submitting && "hover:bg-muted/50"), children: /* @__PURE__ */ jsxs("label", { htmlFor: inputId, className: cn("flex min-h-9 cursor-pointer items-start gap-2.5 px-2 py-1.5", (option.disabled || disabled || submitting) && "cursor-not-allowed opacity-50"), children: [
                /* @__PURE__ */ jsx(RadioGroupItem, { id: inputId, value: option.id, disabled: disabled || submitting || option.disabled, "aria-labelledby": labelId, className: "mt-0.5" }),
                /* @__PURE__ */ jsxs("span", { id: labelId, className: "min-w-0 flex-1 text-sm text-foreground", children: [
                  /* @__PURE__ */ jsx("span", { className: "block", children: option.label }),
                  option.detail != null ? /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-xs text-muted-foreground", children: option.detail }) : null
                ] })
              ] }) }, option.id);
            }),
            question.other ? (() => {
              const otherSelected = answer.optionIds.includes(question.other.id);
              const otherId = `${generatedId}-${domPart(question.id)}-${domPart(question.other.id)}`;
              const otherLabelId = `${otherId}-label`;
              return /* @__PURE__ */ jsxs("div", { className: cn("transition-colors", otherSelected && "bg-muted/50", !disabled && !submitting && "hover:bg-muted/50"), children: [
                /* @__PURE__ */ jsxs("label", { htmlFor: otherId, className: cn("flex min-h-9 cursor-pointer items-center gap-2.5 px-2 py-1.5 text-sm text-foreground", (disabled || submitting) && "cursor-not-allowed opacity-50"), children: [
                  /* @__PURE__ */ jsx(RadioGroupItem, { id: otherId, value: question.other.id, disabled: disabled || submitting, "aria-labelledby": otherLabelId }),
                  /* @__PURE__ */ jsx("span", { id: otherLabelId, children: question.other.label })
                ] }),
                otherSelected ? /* @__PURE__ */ jsx(
                  "input",
                  {
                    value: answer.otherText ?? "",
                    disabled: disabled || submitting,
                    onChange: (event) => updateAnswer({ ...answer, otherText: event.target.value }),
                    placeholder: question.other.placeholder ?? copy.otherPlaceholder,
                    "aria-label": question.other.placeholder ?? copy.otherPlaceholder,
                    className: "mb-2 ml-9 w-[calc(100%-2.75rem)] rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  }
                ) : null
              ] }, question.other.id);
            })() : null
          ]
        }
      ) : /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-0", children: [
        question.options.map((option) => {
          const checked = answer.optionIds.includes(option.id);
          const inputId = `${generatedId}-${domPart(question.id)}-${domPart(option.id)}`;
          const labelId = `${inputId}-label`;
          return /* @__PURE__ */ jsxs("label", { htmlFor: inputId, className: cn("flex min-h-9 cursor-pointer items-start gap-2.5 px-2 py-1.5 transition-colors", checked && "bg-muted/50", !option.disabled && !disabled && !submitting && "hover:bg-muted/50", (option.disabled || disabled || submitting) && "cursor-not-allowed opacity-50"), children: [
            /* @__PURE__ */ jsx(Checkbox, { id: inputId, checked, disabled: disabled || submitting || option.disabled, onCheckedChange: () => toggleOption(option.id), "aria-labelledby": labelId, className: "mt-0.5" }),
            /* @__PURE__ */ jsxs("span", { id: labelId, className: "min-w-0 flex-1 text-sm text-foreground", children: [
              /* @__PURE__ */ jsx("span", { className: "block", children: option.label }),
              option.detail != null ? /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-xs text-muted-foreground", children: option.detail }) : null
            ] })
          ] }, option.id);
        }),
        question.other ? (() => {
          const otherSelected = answer.optionIds.includes(question.other.id);
          const otherId = `${generatedId}-${domPart(question.id)}-${domPart(question.other.id)}`;
          const otherLabelId = `${otherId}-label`;
          return /* @__PURE__ */ jsxs("div", { className: cn("transition-colors", otherSelected && "bg-muted/50"), children: [
            /* @__PURE__ */ jsxs("label", { htmlFor: otherId, className: cn("flex min-h-9 cursor-pointer items-center gap-2.5 px-2 py-1.5 text-sm text-foreground transition-colors", !disabled && !submitting && "hover:bg-muted/50", (disabled || submitting) && "cursor-not-allowed opacity-50"), children: [
              /* @__PURE__ */ jsx(Checkbox, { id: otherId, checked: otherSelected, disabled: disabled || submitting, onCheckedChange: () => toggleOption(question.other.id), "aria-labelledby": otherLabelId }),
              /* @__PURE__ */ jsx("span", { id: otherLabelId, children: question.other.label })
            ] }),
            otherSelected ? /* @__PURE__ */ jsx(
              "input",
              {
                value: answer.otherText ?? "",
                disabled: disabled || submitting,
                onChange: (event) => updateAnswer({ ...answer, otherText: event.target.value }),
                placeholder: question.other.placeholder ?? copy.otherPlaceholder,
                "aria-label": question.other.placeholder ?? copy.otherPlaceholder,
                className: "mb-2 ml-9 w-[calc(100%-2.75rem)] rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              }
            ) : null
          ] });
        })() : null
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-3 flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "sm", disabled: disabled || submitting || questionIndex === 0 || !onActiveQuestionChange, onClick: () => onActiveQuestionChange?.(questions[questionIndex - 1].id), children: copy.back }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "sm", disabled: disabled || submitting || !onSkip, onClick: () => onSkip?.(question.id), children: copy.skip }),
        /* @__PURE__ */ jsxs(Button, { type: "button", variant: "primary", size: "sm", disabled: disabled || submitting || !canContinue || (isLast ? !onSubmit : !onActiveQuestionChange), onClick: continueQuestion, children: [
          isLast ? submitting ? copy.submitting : copy.submit : copy.next,
          !isLast ? /* @__PURE__ */ jsx(ArrowRight, { "aria-hidden": true, className: "ml-1 h-3.5 w-3.5" }) : null
        ] })
      ] })
    ] })
  ] });
}
var approval_question_default = ApprovalQuestion;

export { ApprovalQuestion, approval_question_default };
//# sourceMappingURL=chunk-CP5WTR3P.js.map
//# sourceMappingURL=chunk-CP5WTR3P.js.map
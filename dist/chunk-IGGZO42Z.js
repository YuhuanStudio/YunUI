"use client";
import { Switch } from './chunk-X64XXLHA.js';
import { mirrorKey } from './chunk-7NZQUPSB.js';
import { PickerRow, Picker } from './chunk-YYG52PAH.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { FloatingPanel } from './chunk-DUSEHR6R.js';
import { useClientWidth } from './chunk-5Z23PGLO.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { rowHeadingClass, panelClass, TextAction } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useId, useState, useRef, useLayoutEffect, useEffect, Fragment } from 'react';
import { jsxs, jsx, Fragment as Fragment$1 } from 'react/jsx-runtime';

var LABELS = {
  on: "On",
  off: "Off",
  toggle: "Run this automation",
  input: "Automation sentence",
  placeholder: "When something happens, do something\u2026",
  suggestions: "Suggestions",
  offered: (ending) => `Suggestion: ${ending}. Press Tab to take it.`,
  remove: "Remove",
  incomplete: "Finish the sentence to turn it on"
};
var CJK = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/;
var BREAK = /[\s,.;:!?，。、；：！？（()）「」『』]/;
var STOPPED = /[.!?。！？]\s*$/;
var AGAINST = /^[\s,.;:!?，。、；：！？]/;
var PUNCTUATION = /^[,.;:!?，。、；：！？]+/;
var startsAt = (text, at) => at === 0 || BREAK.test(text[at - 1]) || CJK.test(text[at - 1]) || CJK.test(text[at] ?? "");
var has = (parts, id) => parts.some((part) => typeof part !== "string" && (part.id === id || part.id.startsWith(`${id}-`)));
var partOf = (rule, value) => ({ id: rule.id, label: rule.label, value, options: rule.options });
function fromRules(text, pending, parts, rules) {
  const found = [];
  for (let at = text.length - pending.length; at < text.length && !found.length; at++) {
    if (!startsAt(text, at) || /\s/.test(text[at])) continue;
    const typed = text.slice(at);
    const lower = typed.toLowerCase();
    for (const rule of rules) {
      if (typed.length < (rule.minLength || 1) || rule.after && !rule.after.test(text.slice(0, at))) continue;
      for (const option of rule.options) {
        if (found.length === 5) break;
        if (option.disabled || !option.label.toLowerCase().startsWith(lower)) continue;
        found.push({ typed, part: partOf(rule, option.value) });
      }
    }
  }
  if (found.length) return found;
  const next = rules.find((rule) => rule.prompt !== void 0 && !has(parts, rule.id));
  if (!next) return found;
  const begun = pending.startsWith(" ") && !next.prompt.startsWith(" ") ? pending.slice(1) : pending;
  for (const option of next.options) {
    if (found.length === 5) break;
    if (option.disabled || !(next.prompt + option.label).toLowerCase().startsWith(begun.toLowerCase())) continue;
    found.push({ typed: begun, lead: next.prompt, part: partOf(next, option.value) });
  }
  return found;
}
var named = (offer) => offer.part.options.find((option) => option.value === offer.part.value)?.label ?? offer.part.value;
var spoken = (part) => {
  if (typeof part === "string") return part;
  if ("options" in part) return part.options.find((option) => option.value === part.value)?.label ?? part.value;
  return part.value || ("placeholder" in part ? part.placeholder : void 0) || part.label;
};
var VALUE = /* @__PURE__ */ cn("rounded-md box-decoration-clone bg-hover transition-[background-color,box-shadow] duration-(--dur-fast) starting:bg-transparent starting:shadow-none", "shadow-[calc(var(--reach-start,4px)*-1)_0_0_var(--color-hover),var(--reach-end,4px)_0_0_var(--color-hover)]");
var STRONG = "bg-selected shadow-[calc(var(--reach-start,4px)*-1)_0_0_var(--color-selected),var(--reach-end,4px)_0_0_var(--color-selected)]";
var PRESSABLE = "hit-area cursor-pointer hover:bg-selected hover:shadow-[calc(var(--reach-start,4px)*-1)_0_0_var(--color-selected),var(--reach-end,4px)_0_0_var(--color-selected)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";
var WHOLE = "whitespace-nowrap";
var TIMES = /* @__PURE__ */ Array.from({ length: 48 }, (_, i) => {
  const time = `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`;
  return { value: time, label: time };
});
var bare = (options) => new Set(options.map((option) => option.icon)).size > 1 ? options : options.map(({ icon: _icon, ...option }) => option);
var UNDER_WORDS = "ml-[calc(-0.25rem_-_var(--row-x)_-_1px)]";
var HOLD = "\u200B";
var unheld = (text) => text.split(HOLD).join("");
var caretIn = (element) => {
  const selection = element.ownerDocument.getSelection();
  if (!selection?.rangeCount || !element.contains(selection.focusNode)) return null;
  const range = element.ownerDocument.createRange();
  range.selectNodeContents(element);
  range.setEnd(selection.focusNode, selection.focusOffset);
  return { at: unheld(range.toString()).length, collapsed: selection.isCollapsed };
};
function setCaret(element, at) {
  const selection = element.ownerDocument.getSelection();
  const range = element.ownerDocument.createRange();
  const node = element.firstChild;
  const held = node?.textContent?.startsWith(HOLD) ? 1 : 0;
  if (node) range.setStart(node, Math.min(at + held, node.textContent?.length ?? 0));
  else range.setStart(element, 0);
  range.collapse(true);
  selection?.removeAllRanges();
  selection?.addRange(range);
}
function Words({ value, onWords, field, className, ...props }) {
  const own = useRef(null);
  useLayoutEffect(() => {
    const element = own.current;
    if (!element || (value ? unheld(element.textContent ?? "") === value : element.textContent === HOLD)) return;
    const caret = element.ownerDocument.activeElement === element ? caretIn(element)?.at : void 0;
    element.textContent = value || HOLD;
    if (caret !== void 0) setCaret(element, Math.min(caret, value.length));
  }, [value]);
  return /* @__PURE__ */ jsx(
    "span",
    {
      ...props,
      ref: (node) => {
        own.current = node;
        if (field) field.current = node;
      },
      contentEditable: "plaintext-only",
      suppressContentEditableWarning: true,
      spellCheck: false,
      tabIndex: 0,
      onInput: (event) => onWords(unheld(event.currentTarget.textContent ?? "").replace(/\n/g, ""), event.nativeEvent.isComposing === true),
      className: cn("-mx-px whitespace-pre-wrap px-px outline-none", className)
    }
  );
}
function AutomationSentence({ parts: given, defaultParts, onChange, onPartsChange, rules, suggest, complete: told, title, enabled, onEnabledChange, lastRun, disabled, labels, className }) {
  const L = mergeLabels(LABELS, labels);
  const sentenceId = useId();
  const listId = `${sentenceId}list`;
  const [own, setOwn] = useState(defaultParts ?? []);
  const parts = given ?? own;
  const writing = Boolean(rules || suggest);
  const off = disabled || !(onChange || onPartsChange || defaultParts || writing);
  const update = (next) => {
    if (given === void 0) setOwn(next);
    onPartsChange?.(next);
  };
  const change = (id, value2) => {
    onChange?.(id, value2);
    if (writing || onPartsChange || given === void 0) update(parts.map((part) => typeof part !== "string" && part.id === id ? { ...part, value: value2 } : part));
  };
  const trailing = writing && typeof parts[parts.length - 1] === "string";
  const value = trailing ? parts[parts.length - 1] : "";
  const before = trailing ? parts.slice(0, -1) : parts;
  const missing = rules?.find((rule) => rule.required !== false && !has(parts, rule.id));
  const complete = told ?? !missing;
  const field = useRef(null);
  const unit = useRef(null);
  const mark = useRef(null);
  const root = useRef(null);
  const [focused, setFocused] = useState(false);
  const [composing, setComposing] = useState(false);
  const [atEnd, setAtEnd] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState(null);
  const caret = useRef(null);
  const focusNext = useRef(null);
  useLayoutEffect(() => {
    const next = focusNext.current;
    focusNext.current = null;
    if (next === "field") field.current?.focus();
    else if (next !== null) root.current?.querySelector(`[data-value="${next}"]`)?.focus();
    if (caret.current !== null && field.current) setCaret(field.current, caret.current);
    caret.current = null;
  });
  useEffect(() => {
    if (!focused) return;
    const track = () => {
      const now = field.current && caretIn(field.current);
      if (now) setAtEnd(now.collapsed && now.at === unheld(field.current.textContent ?? "").length);
    };
    document.addEventListener("selectionchange", track);
    return () => document.removeEventListener("selectionchange", track);
  }, [focused]);
  const open = writing && !disabled && focused && !composing && !dismissed && atEnd;
  const text = open ? before.map(spoken).join("") + value : "";
  const offers = open ? (suggest ? suggest(text) : fromRules(text, value, before, rules ?? [])).filter((offer) => offer.typed.length <= value.length) : [];
  const at = Math.min(active, offers.length - 1);
  const current = offers.length ? offers[at] : void 0;
  const ending = current ? (current.lead ?? "") + named(current) : "";
  const ghost = current && ending.toLowerCase().startsWith(current.typed.toLowerCase()) ? ending.slice(current.typed.length) : "";
  const leadShown = current?.lead ? Math.max(0, current.lead.length - current.typed.length) : 0;
  const follows = current && rules?.find((rule) => rule.prompt !== void 0 && !has([...before, current.part], rule.id));
  const stopMark = CJK.test(current ? named(current) : spoken(before[before.length - 1] ?? "")) ? "\u3002" : ".";
  const tail = !current || !rules ? "" : follows ? PUNCTUATION.exec(follows.prompt)?.[0] ?? "" : stopMark;
  const unstopped = writing && !disabled && !ghost && complete && !value.trim() && typeof before[before.length - 1] === "object";
  const begun = Boolean(current && (current.typed.trim() || active > 0));
  useLayoutEffect(() => {
    const element = unit.current;
    const base = root.current;
    if (!element || !base || !offers.length) {
      if (place) setPlace(null);
      return;
    }
    const node = field.current?.firstChild;
    const range = document.createRange();
    if (node && current && current.typed.length) {
      range.setStart(node, Math.max(0, (node.textContent?.length ?? 0) - current.typed.length));
      range.setEnd(node, node.textContent?.length ?? 0);
    } else {
      range.selectNodeContents(element.querySelector("[data-ghost] [data-whole]") ?? element);
    }
    const first = range.getClientRects?.()[0] ?? element.getBoundingClientRect();
    const rects = element.getClientRects();
    const last = rects[rects.length - 1] ?? first;
    const box = base.getBoundingClientRect();
    const next = { left: Math.round(first.left - box.left), top: Math.round(last.top - box.top), height: Math.round(last.height) };
    if (next.left !== place?.left || next.top !== place.top || next.height !== place.height) setPlace(next);
  });
  const write = (next) => {
    setDismissed(false);
    setActive(0);
    update(next === "" ? [...before] : [...before, next]);
  };
  const finish = () => {
    setDismissed(true);
    field.current?.blur();
  };
  const stop = (words) => CJK.test(spoken(before[before.length - 1] ?? "") + words) ? "\u3002" : ".";
  const end = () => {
    const words = value.trimEnd();
    const last = words || spoken(before[before.length - 1] ?? "");
    if (complete && last && !STOPPED.test(last)) write(words + stop(words));
    finish();
  };
  const accept = (offer) => {
    const prefix = value.slice(0, value.length - offer.typed.length) + (offer.lead ?? "");
    const taken = new Set(parts.map((part) => typeof part === "string" ? "" : part.id));
    let id = offer.part.id;
    for (let n = 2; taken.has(id); n++) id = `${offer.part.id}-${n}`;
    const set = [...before, ...prefix ? [prefix] : [], { ...offer.part, id }];
    const next = rules?.find((rule) => rule.prompt !== void 0 && !has(set, rule.id));
    const space = !next || CJK.test(named(offer)) || AGAINST.test(next.prompt) ? "" : " ";
    setActive(0);
    setAtEnd(true);
    setDismissed(false);
    caret.current = space.length;
    focusNext.current = "field";
    update([...set, space]);
  };
  const values = [...before.keys()].filter((i) => typeof before[i] !== "string");
  const toValue = (index) => root.current?.querySelector(`[data-value="${index}"]`)?.focus();
  const remove = (index, then) => {
    const next = [...parts];
    next.splice(index, 1);
    const left = next[index - 1];
    const right = next[index];
    if (typeof left === "string" && typeof right === "string") next.splice(index - 1, 2, left.endsWith(" ") && right.startsWith(" ") ? left + right.slice(1) : left + right);
    const previous = [...next.keys()].filter((i) => i < index && typeof next[i] !== "string").pop();
    focusNext.current = then === "before" && previous !== void 0 ? previous : "field";
    const tail2 = next[next.length - 1];
    if (focusNext.current === "field") caret.current = typeof tail2 === "string" ? tail2.length : 0;
    setAtEnd(true);
    update(next);
  };
  const onFieldKey = (event) => {
    if (isComposingKey(event) || composing) return;
    const element = event.currentTarget;
    const key = mirrorKey(event.key, getComputedStyle(element).direction);
    const now = caretIn(element) ?? { at: value.length, collapsed: true };
    const last = now.collapsed && now.at === value.length;
    const plain = !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey;
    if (current && plain) {
      if (event.key === "Tab" || event.key === "Enter" && begun || key === "ArrowRight" && last) {
        event.preventDefault();
        accept(current);
        return;
      }
      if (offers.length > 1 && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
        event.preventDefault();
        setActive((at + (event.key === "ArrowDown" ? 1 : offers.length - 1)) % offers.length);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setDismissed(true);
        return;
      }
    }
    if (event.key === "Enter") {
      event.preventDefault();
      end();
      return;
    }
    if ((event.key === "." || event.key === "\u3002") && last && complete && values.length) {
      event.preventDefault();
      write(value.trimEnd() + event.key);
      finish();
      return;
    }
    if (now.collapsed && now.at === 0 && plain && (event.key === "Backspace" || key === "ArrowLeft") && values.length) {
      event.preventDefault();
      toValue(values[values.length - 1]);
    }
  };
  const onValueKey = (event, index) => {
    if (!writing || off) return;
    const key = mirrorKey(event.key, getComputedStyle(event.currentTarget).direction);
    if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      remove(index, event.key === "Backspace" ? "before" : "field");
    } else if (key === "ArrowLeft" || key === "ArrowRight") {
      event.preventDefault();
      const next = values[values.indexOf(index) + (key === "ArrowLeft" ? -1 : 1)];
      if (next !== void 0) toValue(next);
      else if (key === "ArrowRight") field.current?.focus();
    }
  };
  const muted = disabled || enabled === false && !writing;
  const ink = muted ? "text-muted-foreground" : "text-foreground";
  const beside = (index, step) => {
    let i = index + step;
    let between = "";
    while (typeof parts[i] === "string") {
      between += parts[i];
      i += step;
    }
    if (!parts[i] || between.trim()) return void 0;
    return between ? "1px" : "0px";
  };
  const atValue = !value.trim() && typeof before[before.length - 1] === "object";
  const reach = (index) => ({ "--reach-start": beside(index, -1), "--reach-end": focused && atValue && index === before.length - 1 ? "1px" : beside(index, 1) });
  const sentence = useRef(null);
  const width = useClientWidth(sentence, true);
  useLayoutEffect(() => {
    const box = sentence.current;
    if (!box) return;
    const style = getComputedStyle(box);
    const room = width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    for (const element of box.querySelectorAll("[data-whole]")) {
      element.style.whiteSpace = "";
      if (room > 0 && element.getBoundingClientRect().width > room) element.style.whiteSpace = element.dataset.whole || "normal";
    }
  });
  const slot = (part, index) => {
    if (part.kind === "text") {
      return /* @__PURE__ */ jsx("span", { "data-whole": "pre-wrap", style: reach(index), className: cn(VALUE, "whitespace-pre", !off && "hover:bg-selected focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-ring", ink), children: off ? part.value || part.placeholder || part.label : /* @__PURE__ */ jsxs(Fragment$1, { children: [
        /* @__PURE__ */ jsx(
          Words,
          {
            "data-value": index,
            role: "textbox",
            "aria-label": part.label,
            value: part.value,
            onWords: (words2) => change(part.id, words2),
            onKeyDown: (event) => {
              if (event.key === "Enter" && !isComposingKey(event)) {
                event.preventDefault();
                event.currentTarget.blur();
              }
            },
            className: "whitespace-[inherit]"
          }
        ),
        part.value ? null : /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "pointer-events-none text-muted-foreground", children: part.placeholder ?? part.label })
      ] }) });
    }
    const time = part.kind === "time";
    const options = time ? TIMES.some((option) => option.value === part.value) || !part.value ? TIMES : [{ value: part.value, label: part.value }, ...TIMES] : bare(part.options);
    const words = spoken(part);
    if (off) return /* @__PURE__ */ jsx("span", { "data-whole": true, style: reach(index), className: cn(VALUE, WHOLE, ink), children: words });
    return /* @__PURE__ */ jsx(
      Picker,
      {
        className: "static inline w-auto",
        panelWidth: "auto",
        "aria-label": part.label,
        options,
        value: part.value,
        onChange: (next) => change(part.id, next),
        allowCustom: time ? (typed) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(typed) : false,
        boundaryRef: root,
        header: /* @__PURE__ */ jsx("div", { className: rowHeadingClass, children: part.label }),
        footer: writing ? /* @__PURE__ */ jsx(TextAction, { size: "md", onClick: () => remove(index, "field"), className: "w-full justify-start px-0", children: L.remove }) : void 0,
        trigger: (attrs) => /* @__PURE__ */ jsx(
          "span",
          {
            ...attrs,
            role: "button",
            tabIndex: 0,
            "data-value": index,
            "data-whole": "",
            style: reach(index),
            "aria-label": `${part.label}: ${words}`,
            onKeyDown: (event) => {
              if (!attrs.open && (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                attrs.onClick();
              } else onValueKey(event, index);
            },
            className: cn(VALUE, PRESSABLE, WHOLE, attrs.open && STRONG, ink),
            children: words
          }
        )
      }
    );
  };
  const heading = offers.length && offers.every((offer) => offer.part.label === offers[0].part.label) ? offers[0].part.label : void 0;
  const rows = offers.map((offer) => offer.part.options.find((option) => option.value === offer.part.value));
  const glyphs = new Set(rows.map((option) => option?.icon)).size > 1;
  return /* @__PURE__ */ jsxs("div", { ref: root, "data-yunui": "automation-sentence", className: cn("relative w-full min-w-0 max-w-lg rounded-2xl border border-border bg-card", className), children: [
    title != null ? /* @__PURE__ */ jsx("div", { className: "px-4 pt-3 text-xs font-medium text-muted-foreground", children: title }) : null,
    /* @__PURE__ */ jsx("span", { id: sentenceId, hidden: true, children: parts.map(spoken).join("") }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: sentence,
        role: "group",
        "aria-labelledby": sentenceId,
        className: cn("min-w-0 break-words px-4 py-3 text-base leading-8 [font-kerning:none] [font-variant-ligatures:none] md:text-sm md:leading-7", writing && !disabled && "cursor-text", muted ? "text-muted-foreground" : "text-soft"),
        onMouseDown: writing && !disabled ? (event) => {
          if (!event.currentTarget.contains(event.target) || event.target.closest("[role=button], button, [contenteditable]")) return;
          event.preventDefault();
          field.current?.focus();
          if (field.current) setCaret(field.current, value.length);
          setAtEnd(true);
          setDismissed(false);
        } : void 0,
        children: [
          before.map((part, index) => typeof part === "string" ? /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("span", { className: "whitespace-pre-wrap", children: part }) }, index) : /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("wbr", {}),
            slot(part, index)
          ] }, part.id)),
          writing && !disabled ? /* @__PURE__ */ jsxs("span", { ref: unit, ...current && value && current.typed === value ? { "data-whole": "pre-wrap", className: "whitespace-pre" } : void 0, children: [
            /* @__PURE__ */ jsx(
              Words,
              {
                field,
                role: "combobox",
                "aria-label": L.input,
                "aria-autocomplete": "both",
                "aria-expanded": offers.length > 0,
                "aria-controls": offers.length ? listId : void 0,
                "aria-activedescendant": offers.length > 1 ? `${listId}-${at}` : void 0,
                value,
                onWords: (words, composes) => {
                  const tight = !composes && value === " " && /^ [,.;:!?，。、；：！？]/.test(words);
                  if (tight) caret.current = words.length - 1;
                  setAtEnd(true);
                  write(tight ? words.slice(1) : words);
                },
                onCompositionStart: () => setComposing(true),
                onCompositionEnd: () => setComposing(false),
                onKeyDown: onFieldKey,
                onFocus: () => {
                  setFocused(true);
                  setDismissed(false);
                },
                onBlur: () => {
                  setFocused(false);
                  setComposing(false);
                },
                className: cn("whitespace-[inherit] text-soft", atValue && (value ? "relative inline-block align-text-bottom leading-[1.2]" : "absolute ml-[3px] mt-[calc(1rem_-_0.6em)] leading-[1.2] md:mt-[calc(0.875rem_-_0.6em)]"))
              }
            ),
            ghost && current ? (
              // Pressed, it is taken: the way in where there is no Tab key. Its letters are where they will stay.
              /* @__PURE__ */ jsxs("span", { "aria-hidden": true, "data-ghost": true, onPointerDown: (event) => {
                event.preventDefault();
                accept(current);
              }, className: "cursor-pointer whitespace-pre-wrap text-muted-foreground", children: [
                ghost.slice(0, leadShown),
                /* @__PURE__ */ jsx("wbr", {}),
                /* @__PURE__ */ jsx("span", { "data-whole": "", className: WHOLE, children: ghost.slice(leadShown) }),
                tail
              ] })
            ) : unstopped ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, "data-stop": true, className: cn("text-muted-foreground", focused && "invisible"), children: stopMark }) : parts.length ? null : /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "pointer-events-none text-muted-foreground", children: L.placeholder })
          ] }) : null
        ]
      }
    ),
    writing ? /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: current && ghost ? L.offered(ghost) : "" }) : null,
    place ? /* @__PURE__ */ jsx("span", { ref: mark, "aria-hidden": true, className: "pointer-events-none absolute w-px", style: place }) : null,
    offers.length && place ? /* @__PURE__ */ jsx(
      FloatingPanel,
      {
        anchorRef: mark,
        boundaryRef: root,
        offset: 4,
        className: cn(panelClass, UNDER_WORDS, "w-max min-w-44 max-w-72"),
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            id: listId,
            role: "listbox",
            "aria-label": heading ?? L.suggestions,
            onPointerMove: (event) => {
              const row = event.target.closest("[role=option]")?.id;
              if (row) setActive(Number(row.slice(listId.length + 1)));
            },
            onPointerDown: (event) => event.preventDefault(),
            onMouseDown: (event) => event.preventDefault(),
            className: "p-1 [&_.dropdown-item:hover:not([data-highlighted])]:bg-transparent [&_.dropdown-item:hover:not([data-highlighted])]:before:opacity-0",
            children: [
              heading ? /* @__PURE__ */ jsx("div", { role: "presentation", className: rowHeadingClass, children: heading }) : null,
              offers.map((offer, index) => /* @__PURE__ */ jsx(
                PickerRow,
                {
                  domId: `${listId}-${index}`,
                  option: { value: String(index), label: named(offer), icon: glyphs ? rows[index]?.icon : void 0, meta: heading ? void 0 : offer.part.label },
                  active: index === at,
                  onSelect: (row) => accept(offers[Number(row)])
                },
                `${offer.part.id}-${offer.part.value}`
              ))
            ]
          }
        )
      },
      `${place.left}:${place.top}`
    ) : null,
    onEnabledChange || lastRun != null || writing && !complete ? /* @__PURE__ */ jsxs("div", { className: "flex min-h-11 flex-wrap items-center justify-between gap-2 px-4 pb-2", children: [
      !complete ? /* @__PURE__ */ jsx("span", { "data-missing": true, className: "text-xs text-muted-foreground", children: missing?.missing ?? L.incomplete }) : onEnabledChange ? /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2 text-xs font-medium text-soft", children: [
        /* @__PURE__ */ jsx(Switch, { checked: enabled ?? false, onCheckedChange: onEnabledChange, disabled, label: L.toggle }),
        enabled ? L.on : L.off
      ] }) : /* @__PURE__ */ jsx("span", {}),
      lastRun != null ? /* @__PURE__ */ jsx("span", { className: "min-w-0 text-xs tabular-nums text-muted-foreground", children: lastRun }) : null
    ] }) : null
  ] });
}

export { AutomationSentence };
//# sourceMappingURL=chunk-IGGZO42Z.js.map
//# sourceMappingURL=chunk-IGGZO42Z.js.map
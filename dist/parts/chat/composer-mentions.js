"use client";
import { MentionMarks } from '../../chunk-CA5WLUQC.js';
import { insertMention, applyMentionChange, sameMentions, snapSelection } from '../../chunk-PZ2GZCSO.js';
import { mentionInner } from '../../chunk-P4IFR3WJ.js';
import { isComposingKey } from '../../chunk-YDO5NCZ7.js';
import { cn } from '../../chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import { useRef, useState } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var PAINT = "text-transparent caret-foreground [font-kerning:none] [font-variant-ligatures:none] [&::selection]:bg-[color-mix(in_srgb,var(--text-primary)_18%,transparent)] [&::selection]:text-transparent";
var REMEMBERED = 100;
var TYPE = ["fontFamily", "fontSize", "fontWeight", "fontStyle", "letterSpacing", "wordSpacing", "lineHeight", "textAlign", "textIndent", "textTransform", "tabSize", "direction", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"];
function ComposerMentions(props) {
  const { field, value, mentions, onLink, held, className } = props;
  const { text, spans } = mentionInner(value, mentions);
  const shown = held ?? text;
  const mirror = useRef(null);
  const now = useRef({ ...props, text, spans });
  const [composed, setComposed] = useState(null);
  const [history] = useState(() => []);
  useIsomorphicLayoutEffect(() => {
    now.current = { ...props, text, spans };
  });
  useIsomorphicLayoutEffect(() => {
    const report = (next) => {
      const { value: value2, mentions: mentions2, text: text2, onChange, onMentionsChange } = now.current;
      if (mentions2.length && next.text !== text2) {
        history.push({ value: value2, mentions: [...mentions2], text: text2 });
        if (history.length > REMEMBERED) history.shift();
      }
      if (next.value !== value2) onChange(next.value);
      if (!sameMentions(next.mentions, mentions2)) onMentionsChange?.(next.mentions);
      return next;
    };
    onLink({
      paint: PAINT,
      change(next, caret, inputType, composing) {
        const back = inputType?.startsWith("history") ? [...history].reverse().find((entry) => entry.text === next) : void 0;
        const state = back ? { ...back, caret } : applyMentionChange(now.current.value, now.current.mentions, next, caret);
        if (composing && state.text !== next) return null;
        return report(state);
      },
      insert: (start, end, item, spaceBefore) => report(insertMention(now.current.value, now.current.mentions, start, end, item, spaceBefore))
    });
    return () => onLink(null);
  }, []);
  useIsomorphicLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    let previous = { start: el.selectionStart, end: el.selectionEnd };
    let pressed = false;
    let from = null;
    const settle = (pointer) => {
      if (from !== null || document.activeElement !== el) return;
      const start = el.selectionStart, end = el.selectionEnd;
      const next = snapSelection(now.current.spans, start, end, previous, pointer);
      previous = next;
      if (next.start !== start || next.end !== end) el.setSelectionRange(next.start, next.end, el.selectionDirection);
    };
    const moved = () => {
      if (!pressed) settle(false);
    };
    const down = () => {
      pressed = true;
    };
    const up = () => {
      if (pressed) {
        pressed = false;
        settle(true);
      }
    };
    const key = (event) => {
      if (isComposingKey(event) || event.altKey || event.ctrlKey || event.metaKey || el.selectionStart !== el.selectionEnd) return;
      const at = el.selectionStart;
      const span = event.key === "Backspace" ? now.current.spans.find((item) => item.end === at) : event.key === "Delete" ? now.current.spans.find((item) => item.start === at) : void 0;
      if (span) el.setSelectionRange(span.start, span.end);
    };
    const begin = () => {
      from = el.selectionStart;
    };
    const write = () => {
      if (from !== null) setComposed([from, el.selectionEnd]);
    };
    const finish = () => {
      from = null;
      setComposed(null);
    };
    const scroll = () => {
      if (mirror.current) mirror.current.scrollTop = el.scrollTop;
    };
    const listeners = [
      [el, "keydown", key],
      [el, "keyup", moved],
      [el, "select", moved],
      [document, "selectionchange", moved],
      [el, "pointerdown", down],
      [window, "pointerup", up],
      [window, "pointercancel", up],
      [el, "compositionstart", begin],
      [el, "input", write],
      [el, "compositionupdate", write],
      [el, "compositionend", finish],
      [el, "scroll", scroll]
    ];
    listeners.forEach(([target, type, listener]) => target.addEventListener(type, listener));
    return () => listeners.forEach(([target, type, listener]) => target.removeEventListener(type, listener));
  }, [field]);
  const drawn = mentions.length > 0;
  useIsomorphicLayoutEffect(() => {
    const el = field.current;
    const box = mirror.current;
    if (!drawn || !el || !box) return;
    const lay = () => {
      const style = getComputedStyle(el);
      for (const name of TYPE) box.style[name] = style[name];
      box.style.top = `${el.offsetTop}px`;
      box.style.left = `${el.offsetLeft}px`;
      box.style.width = `${el.clientWidth}px`;
      box.style.height = `${el.clientHeight}px`;
      box.scrollTop = el.scrollTop;
    };
    lay();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(lay);
    watch.observe(el);
    return () => watch.disconnect();
  }, [drawn, field]);
  useIsomorphicLayoutEffect(() => {
    if (mirror.current && field.current) mirror.current.scrollTop = field.current.scrollTop;
  }, [shown]);
  if (!drawn) return null;
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: mirror,
      "aria-hidden": true,
      "data-yunui": "chat-composer-mirror",
      className: cn("pointer-events-none absolute box-border overflow-hidden whitespace-pre-wrap break-words text-foreground [font-kerning:none] [font-variant-ligatures:none]", className),
      children: /* @__PURE__ */ jsxs("div", { className: "supports-[(-webkit-touch-callout:none)]:px-[3px]", children: [
        /* @__PURE__ */ jsx(MentionMarks, { text: shown, spans: held === null ? spans : [], marked: composed }),
        "\u200B"
      ] })
    }
  );
}

export { ComposerMentions };
//# sourceMappingURL=composer-mentions.js.map
//# sourceMappingURL=composer-mentions.js.map
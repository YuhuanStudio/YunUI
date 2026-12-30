"use client";
import { fieldClass, panelClass } from '../../chunk-OKETOVS5.js';
import { cn } from '../../chunk-QPQLRDFA.js';
import '../../chunk-YQZMSOMH.js';
import { useRef, useState, useId, useEffect } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { jsxs, jsx } from 'react/jsx-runtime';

function EditField({ value, type, name, end, failed, validate, onCommit, onDone }) {
  const input = useRef(null);
  const [from] = useState(value);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const done = useRef(false);
  const waiting = useRef(false);
  const errorId = useId();
  useEffect(() => {
    input.current?.focus();
    input.current?.select();
  }, []);
  const close = () => {
    if (done.current) return;
    done.current = true;
    onDone(document.activeElement === input.current);
  };
  const refuse = (reason) => {
    waiting.current = false;
    setBusy(false);
    setError(reason instanceof Error && reason.message || failed);
  };
  const commit = () => {
    if (done.current || waiting.current) return;
    if (input.current?.validity.badInput) return setError(failed);
    const next = input.current.value;
    if (next === from) return close();
    const wrong = validate?.(next);
    if (wrong) return setError(wrong);
    setError(null);
    try {
      const result = onCommit(next);
      if (!result) return close();
      waiting.current = true;
      setBusy(true);
      result.then(close, refuse);
    } catch (reason) {
      refuse(reason);
    }
  };
  return (
    // a layer of its own while it is open: Escape gives up the field and not the dialog it may be in
    /* @__PURE__ */ jsxs(Popover.Root, { open: true, children: [
      /* @__PURE__ */ jsx(Popover.Anchor, { asChild: true, children: /* @__PURE__ */ jsx(
        "input",
        {
          ref: input,
          type,
          step: type === "number" ? "any" : void 0,
          value: draft,
          readOnly: busy,
          "aria-label": name,
          "aria-busy": busy || void 0,
          "aria-invalid": error ? true : void 0,
          "aria-describedby": error ? errorId : void 0,
          className: cn(
            fieldClass({ size: "sm", invalid: !!error }),
            "yunui-dt-field absolute top-1/2 w-[calc(100%+0.75rem)] min-w-20 -translate-y-1/2 px-2 text-ui [text-align:inherit] max-md:text-base pointer-coarse:h-11",
            end ? "-end-1.5" : "-start-1.5",
            // no spinner: it would take the room of the number
            "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none",
            busy && "opacity-60"
          ),
          onChange: (event) => {
            setDraft(event.target.value);
            setError(null);
          },
          onBlur: commit,
          onKeyDown: (event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter") {
              event.preventDefault();
              commit();
            } else if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              close();
            }
          }
        }
      ) }),
      /* @__PURE__ */ jsx(Popover.Portal, { children: /* @__PURE__ */ jsx(
        Popover.Content,
        {
          side: "bottom",
          align: "start",
          sideOffset: 4,
          collisionPadding: 8,
          role: "presentation",
          className: cn(panelClass, "z-[120] max-w-64 px-2.5 py-1 text-xs text-error", !error && "sr-only"),
          onOpenAutoFocus: (event) => event.preventDefault(),
          onCloseAutoFocus: (event) => event.preventDefault(),
          onEscapeKeyDown: (event) => {
            event.preventDefault();
            close();
          },
          onInteractOutside: (event) => event.preventDefault(),
          children: /* @__PURE__ */ jsx("span", { id: errorId, role: "alert", children: error })
        }
      ) })
    ] })
  );
}

export { EditField };
//# sourceMappingURL=data-table-edit.js.map
//# sourceMappingURL=data-table-edit.js.map
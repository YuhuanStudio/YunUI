"use client";
import { PasswordInput } from './chunk-QVRQF6EY.js';
import { Label } from './chunk-6Q4BGIBB.js';
import { Input } from './chunk-EUSU4WPY.js';
import { Badge } from './chunk-4ZX2OXC5.js';
import { TextShimmer } from './chunk-VD3YU5DV.js';
import { Button } from './chunk-ZEY7FKEQ.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { FieldError } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useId, useState, useEffect } from 'react';
import { KeyRound, ArrowUpRight } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var LABELS = {
  connect: "Connect",
  connecting: "Connecting\u2026",
  connected: "Connected",
  failed: "Couldn\u2019t connect. Check the values and try again.",
  replace: "Replace keys",
  required: "Paste a value to continue.",
  optional: "Optional",
  getKey: "Get it",
  show: (field) => `Show ${field}`,
  hide: (field) => `Hide ${field}`,
  moved: (field) => `That looked like ${field}, so it was put there.`
};
function CredentialSetup({ title, description, icon, fields, status = "idle", reason, onConnect, onReplace, labels, className }) {
  const L = mergeLabels(LABELS, labels);
  const uid = useId();
  const [values, setValues] = useState({});
  const [missing, setMissing] = useState([]);
  const [moved, setMoved] = useState();
  const connecting = status === "connecting";
  const connected = status === "connected";
  useEffect(() => {
    if (connected) setValues({});
  }, [connected]);
  const write = (next) => {
    setValues((current) => ({ ...current, ...next }));
    setMissing((current) => current.filter((id) => !next[id]));
  };
  const paste = (field, event) => {
    if (connecting) return;
    const text = event.clipboardData.getData("text");
    const found = {};
    for (const line of text.split(/\r?\n/)) {
      const match = /^\s*(?:export\s+)?([\w.-]+)\s*=\s*(.*?)\s*$/.exec(line);
      const target = match && fields.find((item) => item.env === match[1] || item.id === match[1]);
      if (target) found[target.id] = match[2].replace(/^(["'])(.*)\1$/, "$2");
    }
    if (Object.keys(found).length) {
      event.preventDefault();
      setMoved(void 0);
      write(found);
      return;
    }
    const value = text.trim();
    const other = field.matches?.(value) ? void 0 : fields.find((item) => item.id !== field.id && item.matches?.(value));
    if (!other) return setMoved(void 0);
    event.preventDefault();
    setMoved(other.id);
    write({ [other.id]: value });
    document.getElementById(`${uid}-${other.id}`)?.focus();
  };
  const submit = (event) => {
    event.preventDefault();
    if (connecting || !onConnect) return;
    const trimmed = Object.fromEntries(fields.map((field) => [field.id, (values[field.id] ?? "").trim()]));
    const empty = fields.filter((field) => !field.optional && !trimmed[field.id]).map((field) => field.id);
    setMissing(empty);
    setMoved(void 0);
    if (empty.length) document.getElementById(`${uid}-${empty[0]}`)?.focus();
    else onConnect(trimmed);
  };
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "credential-setup", "data-status": status, "aria-labelledby": `${uid}-title`, className: cn("w-full min-w-0 max-w-md rounded-2xl border border-border bg-card p-4", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-2", children: [
      /* @__PURE__ */ jsx("span", { className: "flex h-5 w-4 shrink-0 items-center justify-center text-muted-foreground [&_img]:size-4 [&_svg]:size-4", children: icon ?? /* @__PURE__ */ jsx(KeyRound, { "aria-hidden": true }) }),
      /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsx("h3", { id: `${uid}-title`, className: "m-0 break-words text-sm font-semibold text-foreground", children: title }),
        description != null ? /* @__PURE__ */ jsx("p", { className: "m-0 mt-0.5 text-xs text-muted-foreground", children: description }) : null
      ] }),
      /* @__PURE__ */ jsx("span", { role: "status", className: "shrink-0", children: connected ? /* @__PURE__ */ jsx(Badge, { variant: "success", children: L.connected }) : null })
    ] }),
    connected ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("dl", { className: "m-0 mt-3 flex flex-col gap-2 text-ui", children: fields.map((field) => /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-baseline justify-between gap-3", children: [
        /* @__PURE__ */ jsx("dt", { className: "min-w-0 break-words text-soft", children: field.label }),
        /* @__PURE__ */ jsx("dd", { className: "m-0 min-w-0 truncate font-mono text-xs text-muted-foreground", children: field.masked ?? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" })
      ] }, field.id)) }),
      onReplace ? /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "secondary", onClick: onReplace, className: "mt-3", children: L.replace }) : null
    ] }) : /* @__PURE__ */ jsxs("form", { noValidate: true, onSubmit: submit, className: "mt-3 flex flex-col gap-3", children: [
      fields.map((field) => {
        const id = `${uid}-${field.id}`;
        const error = field.error ?? (missing.includes(field.id) ? L.required : void 0);
        const note = moved === field.id;
        const shared = {
          id,
          value: values[field.id] ?? "",
          placeholder: field.placeholder,
          error,
          readOnly: connecting,
          required: !field.optional,
          autoComplete: "off",
          spellCheck: false,
          autoCapitalize: "off",
          "aria-describedby": field.hint != null || note ? `${id}-hint` : void 0,
          onPaste: (event) => paste(field, event),
          onChange: (event) => {
            setMoved(void 0);
            write({ [field.id]: event.target.value });
          }
        };
        return /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-1.5 flex min-w-0 items-baseline justify-between gap-2 text-xs", children: [
            /* @__PURE__ */ jsxs(Label, { htmlFor: id, className: "mb-0 min-w-0 break-words", children: [
              field.label,
              field.optional ? /* @__PURE__ */ jsxs("span", { className: "font-normal", children: [
                " \xB7 ",
                L.optional
              ] }) : null
            ] }),
            field.href ? /* @__PURE__ */ jsxs("a", { href: field.href, target: "_blank", rel: "noreferrer", className: "hit-area relative inline-flex shrink-0 items-center gap-0.5 rounded-md text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-ring", children: [
              field.linkLabel ?? L.getKey,
              /* @__PURE__ */ jsx(ArrowUpRight, { "aria-hidden": true, className: "size-3" })
            ] }) : null
          ] }),
          field.secret === false ? /* @__PURE__ */ jsx(Input, { ...shared }) : /* @__PURE__ */ jsx(PasswordInput, { ...shared, labels: { show: L.show(field.label), hide: L.hide(field.label) } }),
          field.hint != null || note ? /* @__PURE__ */ jsx("p", { id: `${id}-hint`, "aria-live": "polite", className: "m-0 mt-1 break-words text-xs text-muted-foreground", children: note ? L.moved(field.label) : field.hint }) : null
        ] }, field.id);
      }),
      status === "failed" ? /* @__PURE__ */ jsx("div", { role: "alert", children: /* @__PURE__ */ jsx(FieldError, { children: reason ?? L.failed }) }) : null,
      /* @__PURE__ */ jsxs("div", { className: "flex min-h-7 flex-wrap items-center justify-end gap-2", children: [
        connecting ? /* @__PURE__ */ jsx("span", { role: "status", className: "mr-auto text-ui font-medium", children: /* @__PURE__ */ jsx(TextShimmer, { text: L.connecting }) }) : null,
        /* @__PURE__ */ jsx(Button, { type: "submit", size: "sm", variant: "primary", disabled: connecting || !onConnect, children: L.connect })
      ] })
    ] })
  ] });
}

export { CredentialSetup };
//# sourceMappingURL=chunk-5XOQARXX.js.map
//# sourceMappingURL=chunk-5XOQARXX.js.map
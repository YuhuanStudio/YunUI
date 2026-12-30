"use client";
import { cn } from './chunk-QPQLRDFA.js';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

function LiveCaptions({ captions, max = 2, align = "center", labels, className }) {
  const shown = max === Infinity ? captions : captions.slice(-Math.max(1, max));
  const said = shown.filter((caption) => !caption.live).at(-1);
  const name = (from) => from === "user" ? labels?.user ?? "You" : labels?.agent ?? "Agent";
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "live-captions", className: cn("flex min-h-[6.5rem] w-full min-w-0 max-w-md flex-col justify-end gap-2 text-pretty", align === "center" ? "text-center" : "text-start", className), children: [
    shown.map((caption, i) => /* @__PURE__ */ jsxs("p", { "data-from": caption.from, className: cn("m-0 break-words leading-relaxed transition-opacity duration-(--dur-slow) motion-reduce:transition-none", caption.from === "user" ? "text-sm text-muted-foreground" : "text-base text-foreground", i < shown.length - 1 && "opacity-60"), children: [
      /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
        name(caption.from),
        ": "
      ] }),
      caption.text,
      caption.interrupted && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true", title: labels?.interrupted ?? "Interrupted", className: "ms-1.5 inline-block h-[0.95em] w-[3px] translate-y-[0.15em] rounded-full bg-(--line-ink) opacity-50" }),
        /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
          " (",
          labels?.interrupted ?? "Interrupted",
          ")"
        ] })
      ] })
    ] }, caption.id)),
    /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: said && /* @__PURE__ */ jsxs(Fragment, { children: [
      name(said.from),
      ": ",
      said.text
    ] }) })
  ] });
}

export { LiveCaptions };
//# sourceMappingURL=chunk-RFISXZRJ.js.map
//# sourceMappingURL=chunk-RFISXZRJ.js.map
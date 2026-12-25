"use client";
import { SpinnerGlyph } from './chunk-DRQJL6LP.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef } from 'react';
import { Camera } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function AvatarUploader({
  src,
  fallback,
  size = 48,
  uploading,
  onSelectFile,
  label,
  className
}) {
  const inputRef = useRef(null);
  const initials = size < 36 ? "text-2xs" : size < 48 ? "text-xs" : size < 64 ? "text-sm" : size < 80 ? "text-base" : "text-2xl";
  const glyph = size < 48 ? 14 : size < 80 ? 16 : 20;
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick: () => inputRef.current?.click(),
      disabled: uploading,
      "aria-busy": uploading || void 0,
      "aria-label": label ?? "Change avatar",
      className: cn("hit-area group shrink-0 cursor-pointer rounded-full disabled:cursor-default focus-ring", className),
      style: { width: size, height: size },
      children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            ref: inputRef,
            type: "file",
            accept: "image/*",
            className: "hidden",
            onChange: (e) => {
              const file = e.target.files?.[0];
              if (file) onSelectFile?.(file);
              e.target.value = "";
            }
          }
        ),
        src ? (
          // eslint-disable-next-line @next/next/no-img-element
          /* @__PURE__ */ jsx("img", { src, alt: "", className: "size-full rounded-full object-cover ring-1 ring-border transition-shadow duration-(--dur-fast) group-hover:ring-edge" })
        ) : /* @__PURE__ */ jsx("span", { className: cn("flex size-full items-center justify-center rounded-full bg-tile font-semibold text-foreground", initials, uploading && "text-transparent"), children: fallback }),
        /* @__PURE__ */ jsx(
          "span",
          {
            className: cn(
              "absolute inset-0 flex items-center justify-center rounded-full bg-black/50 transition-opacity duration-(--dur-fast)",
              uploading ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
            ),
            children: uploading ? /* @__PURE__ */ jsx(SpinnerGlyph, { size: glyph, className: "text-pure-white" }) : /* @__PURE__ */ jsx(Camera, { size: glyph, className: "text-pure-white" })
          }
        ),
        !uploading && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full border border-border bg-popover text-muted-foreground [@media(hover:hover)]:hidden", children: /* @__PURE__ */ jsx(Camera, { size: 12 }) })
      ]
    }
  );
}

export { AvatarUploader };
//# sourceMappingURL=chunk-EJLUVNDS.js.map
//# sourceMappingURL=chunk-EJLUVNDS.js.map
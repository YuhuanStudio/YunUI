"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { useRef } from 'react';
import { Loader2, Camera } from 'lucide-react';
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
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick: () => inputRef.current?.click(),
      "aria-label": label,
      className: cn("relative group cursor-pointer shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring", className),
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
          /* @__PURE__ */ jsx("img", { src, alt: "", className: "w-full h-full rounded-full object-cover ring-2 ring-border group-hover:ring-primary transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)" })
        ) : /* @__PURE__ */ jsx("div", { className: "w-full h-full rounded-full bg-linear-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground font-semibold ring-2 ring-border group-hover:ring-primary transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)", style: { fontSize: size * 0.36 }, children: fallback }),
        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 rounded-full bg-black/50 sm:opacity-0 sm:group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity flex items-center justify-center", children: uploading ? /* @__PURE__ */ jsx(Loader2, { size: Math.round(size / 3), className: "text-pure-white animate-spin" }) : /* @__PURE__ */ jsx(Camera, { size: Math.round(size / 3), className: "text-pure-white" }) })
      ]
    }
  );
}

export { AvatarUploader };
//# sourceMappingURL=chunk-LBUJZ5LR.js.map
//# sourceMappingURL=chunk-LBUJZ5LR.js.map
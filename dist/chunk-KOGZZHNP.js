"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function WorkspaceLayout({
  list,
  detail,
  detailWidth = 360,
  stackDetail = false,
  scroll = false,
  detailLabel,
  className
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "workspace-layout",
      className: cn("flex min-w-0 flex-col gap-4 xl:min-h-0 xl:flex-row", scroll && "xl:h-full", className),
      style: { "--workspace-detail-width": `${detailWidth}px` },
      children: [
        /* @__PURE__ */ jsx("div", { "data-slot": "list", className: cn("min-w-0 xl:flex-1", scroll && "xl:min-h-0 xl:overflow-y-auto"), children: list }),
        /* @__PURE__ */ jsx(
          "aside",
          {
            "data-slot": "detail",
            "aria-label": detailLabel,
            className: cn(
              "min-w-0 xl:block xl:w-(--workspace-detail-width) xl:shrink-0",
              stackDetail ? "block" : "hidden",
              scroll && "xl:min-h-0 xl:overflow-y-auto"
            ),
            children: detail
          }
        )
      ]
    }
  );
}
function GroupLabel({ title, description, action, as: Title = "h3", className }) {
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "group-label", className: cn("flex items-end justify-between gap-3 px-1 pb-2", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx(Title, { className: "text-label m-0", children: title }),
      description != null ? /* @__PURE__ */ jsx("p", { className: "m-0 mt-0.5 text-[0.8125rem] leading-snug text-(--text-tertiary)", children: description }) : null
    ] }),
    action != null ? /* @__PURE__ */ jsx("div", { className: "shrink-0", children: action }) : null
  ] });
}

export { GroupLabel, WorkspaceLayout };
//# sourceMappingURL=chunk-KOGZZHNP.js.map
//# sourceMappingURL=chunk-KOGZZHNP.js.map
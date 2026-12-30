"use client";
import { Sheet } from '../../chunk-UDTWFNL3.js';
import '../../chunk-SIHQAQMB.js';
import '../../chunk-4V7QC4WT.js';
import '../../chunk-T43KDVIM.js';
import '../../chunk-KIVJMQSJ.js';
import '../../chunk-5NWAOVJR.js';
import '../../chunk-W2SXYN5U.js';
import '../../chunk-YDO5NCZ7.js';
import '../../chunk-OKETOVS5.js';
import '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function ArtifactSheet({ history, switcher, tools, children, ...sheet }) {
  return /* @__PURE__ */ jsx(
    Sheet,
    {
      ...sheet,
      className: "h-[85dvh] sm:h-auto sm:w-[min(32rem,calc(100vw-1.5rem))] sm:max-w-none",
      footer: /* @__PURE__ */ jsxs("div", { className: "flex w-full min-w-0 flex-col gap-2", children: [
        history,
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsx("span", { children: switcher }),
          /* @__PURE__ */ jsx("span", { className: "flex items-center", children: tools })
        ] })
      ] }),
      children: /* @__PURE__ */ jsx("div", { className: "-mx-4 overflow-x-auto", children })
    }
  );
}

export { ArtifactSheet };
//# sourceMappingURL=artifact-sheet.js.map
//# sourceMappingURL=artifact-sheet.js.map
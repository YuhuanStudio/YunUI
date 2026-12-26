"use client";
import { useMenu } from './chunk-GFBKZUBC.js';
import { FloatingPanel } from './chunk-YIAJJS4S.js';
import { panelClass } from './chunk-XYEYUS2E.js';
import { useYunUI } from './chunk-EEWQJM6B.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useId, useEffect } from 'react';
import { CircleUserRound, LogOut } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function initialsOf(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => String.fromCodePoint(word.codePointAt(0))).join("").toUpperCase();
}
function AccountMenu({
  user,
  items = [],
  signInHref,
  onSignOut,
  labels,
  className
}) {
  const { Link } = useYunUI();
  const { open, setOpen, close, rootRef: ref, triggerRef, panelRef: menuRef } = useMenu();
  const menuId = `${useId()}-account-menu`;
  const signInLabel = labels?.signIn ?? "Sign in";
  const signOutLabel = labels?.signOut ?? "Sign out";
  const fallbackName = labels?.fallbackName ?? "Account";
  const identityKey = user == null ? String(user) : JSON.stringify([user.name ?? "", user.email ?? "", user.avatarUrl ?? ""]);
  useEffect(() => setOpen(false), [identityKey, setOpen]);
  if (user === void 0) {
    return /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("block h-9 w-9", className) });
  }
  if (user === null) {
    return /* @__PURE__ */ jsx(
      Link,
      {
        href: signInHref,
        "aria-label": signInLabel,
        className: cn(
          "flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-ring",
          className
        ),
        children: /* @__PURE__ */ jsx(CircleUserRound, { className: "h-4 w-4" })
      }
    );
  }
  const name = user.name || fallbackName;
  const initials = initialsOf(user.name || user.email || "");
  const rowClass = "dropdown-item w-full text-left";
  return /* @__PURE__ */ jsxs("div", { ref, className: cn("relative", className), children: [
    /* @__PURE__ */ jsx(
      "button",
      {
        ref: triggerRef,
        type: "button",
        onClick: () => setOpen((v) => !v),
        "aria-haspopup": "menu",
        "aria-controls": open ? menuId : void 0,
        "aria-expanded": open,
        "aria-label": labels?.menu ?? name,
        className: "flex h-9 w-9 items-center justify-center overflow-hidden rounded-full transition-colors hover:bg-hover focus-ring",
        children: user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          /* @__PURE__ */ jsx("img", { src: user.avatarUrl, alt: "", width: 28, height: 28, className: "h-7 w-7 rounded-full" })
        ) : initials ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex h-7 w-7 items-center justify-center rounded-full bg-tile text-2xs font-medium text-soft", children: initials }) : /* @__PURE__ */ jsx(CircleUserRound, { className: "h-4 w-4 text-muted-foreground" })
      }
    ),
    open && /* @__PURE__ */ jsxs(
      FloatingPanel,
      {
        id: menuId,
        ref: menuRef,
        anchorRef: ref,
        align: "end",
        role: "menu",
        className: cn(panelClass, "w-56 overflow-y-auto p-1 motion-pop"),
        children: [
          /* @__PURE__ */ jsxs("div", { role: "presentation", className: "mb-1 min-w-0 border-b border-hairline pb-2 pl-(--row-x) pr-(--row-x) pt-1.5", children: [
            /* @__PURE__ */ jsx("p", { className: "m-0 truncate text-ui font-medium", title: name, children: name }),
            user.email && /* @__PURE__ */ jsx("p", { className: "m-0 truncate text-xs text-muted-foreground", title: user.email, children: user.email })
          ] }),
          items.map((item) => {
            const Icon = item.icon;
            const body = /* @__PURE__ */ jsxs(Fragment, { children: [
              Icon && /* @__PURE__ */ jsx(Icon, { className: "size-3.5 shrink-0", "aria-hidden": true }),
              /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: item.label })
            ] });
            return item.onSelect ? /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  close();
                  item.onSelect?.();
                },
                className: rowClass,
                children: body
              },
              item.key
            ) : /* @__PURE__ */ jsx(Link, { href: item.href ?? "#", role: "menuitem", onClick: close, className: rowClass, children: body }, item.key);
          }),
          onSignOut && /* @__PURE__ */ jsxs(Fragment, { children: [
            items.length > 0 && /* @__PURE__ */ jsx("div", { role: "separator", className: "my-1 border-t border-hairline" }),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  close();
                  onSignOut();
                },
                className: rowClass,
                children: [
                  /* @__PURE__ */ jsx(LogOut, { className: "size-3.5 shrink-0", "aria-hidden": true }),
                  /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: signOutLabel })
                ]
              }
            )
          ] })
        ]
      }
    )
  ] });
}

export { AccountMenu };
//# sourceMappingURL=chunk-I3XS7BCE.js.map
//# sourceMappingURL=chunk-I3XS7BCE.js.map
"use client";
import { useDismissOnOutside } from './chunk-PCTRXDER.js';
import { FloatingPanel } from './chunk-ZIQOKLU6.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useState, useRef, useMemo, useId, useEffect } from 'react';
import { CircleUserRound, LogOut } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function AccountMenu({
  user,
  items = [],
  signInHref,
  onSignOut,
  labels,
  className
}) {
  const { Link } = useYunUI();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const insideRefs = useMemo(() => [menuRef], []);
  const menuId = `${useId()}-account-menu`;
  const signInLabel = labels?.signIn ?? "Sign in";
  const signOutLabel = labels?.signOut ?? "Sign out";
  const fallbackName = labels?.fallbackName ?? "Account";
  useDismissOnOutside(open, () => setOpen(false), ref, { escape: false, extraRefs: insideRefs });
  const identityKey = user == null ? String(user) : JSON.stringify([user.name ?? "", user.email ?? "", user.avatarUrl ?? ""]);
  useEffect(() => setOpen(false), [identityKey]);
  useEffect(() => {
    if (!open) return;
    const focusableItems = () => Array.from(
      menuRef.current?.querySelectorAll("[role='menuitem']:not([aria-disabled='true'])") ?? []
    );
    const focusFirstItem = () => focusableItems()[0]?.focus();
    const frame = requestAnimationFrame(focusFirstItem);
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (event.key === "Tab") {
        setOpen(false);
        return;
      }
      const items2 = focusableItems();
      if (!items2.length) return;
      const currentIndex = items2.indexOf(document.activeElement);
      let nextIndex;
      if (event.key === "ArrowDown") nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items2.length;
      else if (event.key === "ArrowUp") nextIndex = currentIndex < 0 ? items2.length - 1 : (currentIndex - 1 + items2.length) % items2.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = items2.length - 1;
      if (nextIndex !== void 0) {
        event.preventDefault();
        event.stopPropagation();
        items2[nextIndex]?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);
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
          "flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground",
          className
        ),
        children: /* @__PURE__ */ jsx(CircleUserRound, { className: "h-4 w-4" })
      }
    );
  }
  const name = user.name || fallbackName;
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
        className: "flex h-9 w-9 items-center justify-center overflow-hidden rounded-full transition-colors hover:bg-foreground/5 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        children: user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          /* @__PURE__ */ jsx("img", { src: user.avatarUrl, alt: "", width: 28, height: 28, className: "h-7 w-7 rounded-full" })
        ) : /* @__PURE__ */ jsx(CircleUserRound, { className: "h-4 w-4 text-muted-foreground" })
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
        className: "z-50 w-56 overflow-y-auto rounded-2xl border border-border bg-popover p-1.5 shadow-lg shadow-black/5",
        children: [
          /* @__PURE__ */ jsxs("div", { className: "border-b border-border px-3 py-2.5", children: [
            /* @__PURE__ */ jsx("p", { className: "truncate text-sm font-medium", children: name }),
            user.email && /* @__PURE__ */ jsx("p", { className: "text-caption truncate", children: user.email })
          ] }),
          items.map((item) => {
            const Icon = item.icon;
            const body = /* @__PURE__ */ jsxs(Fragment, { children: [
              Icon && /* @__PURE__ */ jsx(Icon, { className: "h-4 w-4", "aria-hidden": true }),
              item.label
            ] });
            const rowClass = "mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";
            return item.onSelect ? /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  item.onSelect?.();
                  setOpen(false);
                },
                className: rowClass,
                children: body
              },
              item.key
            ) : /* @__PURE__ */ jsx(
              Link,
              {
                href: item.href ?? "#",
                role: "menuitem",
                onClick: () => setOpen(false),
                className: rowClass,
                children: body
              },
              item.key
            );
          }),
          onSignOut && /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              role: "menuitem",
              onClick: () => {
                onSignOut();
                setOpen(false);
              },
              className: "mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
              children: [
                /* @__PURE__ */ jsx(LogOut, { className: "h-4 w-4", "aria-hidden": true }),
                signOutLabel
              ]
            }
          )
        ]
      }
    )
  ] });
}

export { AccountMenu };
//# sourceMappingURL=chunk-IFI56MCN.js.map
//# sourceMappingURL=chunk-IFI56MCN.js.map
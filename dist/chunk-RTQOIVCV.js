"use client";
import { ThemeToggle } from './chunk-TFCT3DKU.js';
import { Button } from './chunk-S4D5EDBC.js';
import { useDismissOnOutside } from './chunk-LELREKYN.js';
import { panelClass } from './chunk-OKETOVS5.js';
import { useYunUI } from './chunk-SG7PLPQ5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useState, useRef, useEffect, useMemo } from 'react';
import { X, Menu } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function Navbar({
  appName,
  logoSrc = "/favicon.ico",
  links = [],
  currentPath = "/",
  variant = "public",
  labels,
  languageSwitcher,
  themeToggle,
  homeHref = "/",
  loginHref = "/login",
  signupHref = "/signup",
  account,
  brand,
  actions,
  mobileMenuHeader,
  mobileMenuFooter,
  label,
  className
}) {
  const { Link, Image } = useYunUI();
  const [scrollSection, setScrollSection] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef(null);
  const toggleRef = useRef(null);
  useDismissOnOutside(menuOpen, () => setMenuOpen(false), navRef, { escape: false });
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setMenuOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  const signIn = labels?.signIn ?? "Sign In";
  const signUp = labels?.signUp ?? "Sign Up";
  const menuLabel = labels?.menu ?? "Menu";
  const activeSection = useMemo(() => {
    return currentPath === "/" ? scrollSection : "";
  }, [currentPath, scrollSection]);
  useEffect(() => {
    if (currentPath !== "/") return;
    const sections = document.querySelectorAll("section[id]");
    if (sections.length === 0) return;
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150;
      let currentSection = "";
      sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          currentSection = `#${section.id}`;
        }
      });
      setScrollSection(currentSection);
    };
    handleScroll();
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [currentPath]);
  const isActive = (path) => {
    if (currentPath === path) return true;
    if (path.startsWith("/#")) {
      return currentPath === "/" && activeSection === path.slice(1);
    }
    return false;
  };
  return /* @__PURE__ */ jsxs(
    "nav",
    {
      ref: navRef,
      style: { top: "max(1.5rem, env(safe-area-inset-top))" },
      "aria-label": label,
      className: `@container/yunui-nav fixed inset-x-0 mx-auto z-50 px-6 py-2.5 max-w-6xl w-[calc(100%-48px)] bg-background/80 backdrop-blur-xl border border-border rounded-full shadow-raised flex items-center justify-between${className ? ` ${className}` : ""}`,
      children: [
        /* @__PURE__ */ jsx(Link, { href: homeHref, className: "flex items-center gap-2 min-w-0 rounded-full px-2 py-1 -mx-2 hover:bg-hover transition-colors duration-(--dur-base)", children: brand ?? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Image, { src: logoSrc, alt: "", width: 28, height: 28, className: "w-7 h-7 shrink-0" }),
          /* @__PURE__ */ jsx("span", { className: "font-semibold text-sm tracking-tight truncate", children: appName })
        ] }) }),
        variant === "public" && /* @__PURE__ */ jsx("div", { className: "hidden @min-[720px]/yunui-nav:flex items-center gap-6 lg:gap-8 absolute left-1/2 -translate-x-1/2", children: links.map((link, index) => /* @__PURE__ */ jsxs(
          Link,
          {
            href: link.href,
            "aria-current": isActive(link.href) ? "page" : void 0,
            className: "group relative px-2 lg:px-3 py-2 whitespace-nowrap min-w-15 text-center",
            children: [
              /* @__PURE__ */ jsx("span", { className: `text-sm relative z-10 ${isActive(link.href) ? "text-foreground font-medium" : "text-muted-foreground"}`, children: link.label }),
              /* @__PURE__ */ jsx("span", { className: `absolute bottom-1.5 left-1/2 -translate-x-1/2 h-0.5 bg-(--line-ink) rounded-full transition-[opacity,transform] duration-(--dur-base) ease-(--ease-standard) ${isActive(link.href) ? "w-8" : "w-0 group-hover:w-8"}` })
            ]
          },
          `${index}:${link.href}:${link.label}`
        )) }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [
          actions && /* @__PURE__ */ jsx("span", { className: "hidden @min-[720px]/yunui-nav:flex items-center gap-1.5", children: actions }),
          languageSwitcher && /* @__PURE__ */ jsx("span", { className: "hidden @min-[720px]/yunui-nav:flex items-center gap-1.5", children: languageSwitcher }),
          themeToggle ?? /* @__PURE__ */ jsx(ThemeToggle, { variant: "pill" }),
          variant !== "minimal" && account,
          variant !== "minimal" && !account && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(
              Link,
              {
                href: loginHref,
                className: "hidden @min-[720px]/yunui-nav:block text-sm text-muted-foreground hover:text-foreground transition-colors duration-(--dur-base) py-2 whitespace-nowrap min-w-15 text-center",
                children: signIn
              }
            ),
            /* @__PURE__ */ jsx(
              Link,
              {
                href: signupHref,
                className: "hidden @min-[720px]/yunui-nav:inline-block px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-full hover:bg-primary/90 hover:shadow-raised transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) whitespace-nowrap min-w-20 text-center yunui-accent-bg yunui-accent-on",
                children: signUp
              }
            )
          ] }),
          variant === "public" && /* @__PURE__ */ jsx(
            "button",
            {
              ref: toggleRef,
              type: "button",
              onClick: () => setMenuOpen((o) => !o),
              className: "@min-[720px]/yunui-nav:hidden w-9 h-9 rounded-full flex items-center justify-center hover:bg-hover transition-colors focus-ring",
              "aria-label": menuLabel,
              "aria-expanded": menuOpen,
              children: menuOpen ? /* @__PURE__ */ jsx(X, { className: "size-4" }) : /* @__PURE__ */ jsx(Menu, { className: "size-4" })
            }
          )
        ] }),
        variant === "public" && menuOpen && /* @__PURE__ */ jsxs("div", { className: cn(panelClass, "absolute left-0 right-0 top-full mt-2 flex max-h-[calc(100dvh-7rem)] flex-col overflow-y-auto p-1 @min-[720px]/yunui-nav:hidden"), children: [
          mobileMenuHeader,
          links.map((link, index) => /* @__PURE__ */ jsx(
            Link,
            {
              href: link.href,
              "aria-current": isActive(link.href) ? "page" : void 0,
              onClick: () => setMenuOpen(false),
              className: cn("dropdown-item shrink-0", isActive(link.href) && "active"),
              children: /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: link.label })
            },
            `${index}:${link.href}:${link.label}`
          )),
          /* @__PURE__ */ jsx("div", { role: "separator", className: "h-2" }),
          mobileMenuFooter ?? (languageSwitcher && /* @__PURE__ */ jsx("div", { className: "px-2 py-1", children: languageSwitcher })),
          !account && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(Link, { href: loginHref, onClick: () => setMenuOpen(false), className: "dropdown-item shrink-0", children: signIn }),
            /* @__PURE__ */ jsx(Button, { asChild: true, variant: "primary", className: "mt-1 w-full shrink-0", children: /* @__PURE__ */ jsx(Link, { href: signupHref, onClick: () => setMenuOpen(false), children: signUp }) })
          ] })
        ] })
      ]
    }
  );
}
var navbar_default = Navbar;

export { Navbar, navbar_default };
//# sourceMappingURL=chunk-RTQOIVCV.js.map
//# sourceMappingURL=chunk-RTQOIVCV.js.map
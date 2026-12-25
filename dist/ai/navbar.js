"use client";
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';
import { useState, useMemo, useEffect } from 'react';
import { X, Menu } from 'lucide-react';
import { ThemeToggle } from '../primitives/theme-toggle.js';
import { useYunUI } from '../adapters/context.js';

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
      style: { top: "max(1.5rem, env(safe-area-inset-top))" },
      "aria-label": label,
      className: `@container/yunui-nav fixed inset-x-0 mx-auto z-50 px-6 py-2.5 max-w-6xl w-[calc(100%-48px)] bg-background/80 backdrop-blur-xl border border-border rounded-full shadow-md flex items-center justify-between${className ? ` ${className}` : ""}`,
      children: [
        /* @__PURE__ */ jsx(Link, { href: homeHref, className: "flex items-center gap-2 min-w-0 rounded-lg px-2 py-1 -mx-2 hover:bg-foreground/5 transition-colors duration-(--dur-base)", children: brand ?? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Image, { src: logoSrc, alt: "", width: 28, height: 28, className: "w-7 h-7 shrink-0" }),
          /* @__PURE__ */ jsx("span", { className: "font-semibold text-sm tracking-tight truncate", children: appName })
        ] }) }),
        variant === "public" && /* @__PURE__ */ jsx("div", { className: "hidden @min-[720px]/yunui-nav:flex items-center gap-6 lg:gap-8 absolute left-1/2 -translate-x-1/2", children: links.map((link, index) => /* @__PURE__ */ jsxs(
          Link,
          {
            href: link.href,
            className: "group relative px-2 lg:px-3 py-2 whitespace-nowrap min-w-15 text-center",
            children: [
              /* @__PURE__ */ jsx("span", { className: `text-sm relative z-10 ${isActive(link.href) ? "text-foreground font-medium" : "text-muted-foreground"}`, children: link.label }),
              /* @__PURE__ */ jsx("span", { className: `absolute bottom-1.5 left-1/2 -translate-x-1/2 h-0.5 bg-foreground rounded-full transition-[opacity,transform] duration-(--dur-base) ease-(--ease-standard) yunui-accent-bg ${isActive(link.href) ? "w-8" : "w-0 group-hover:w-8"}` })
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
                className: "hidden @min-[720px]/yunui-nav:inline-block px-4 py-2 bg-foreground text-background text-sm font-medium rounded-lg hover:bg-foreground/90 hover:shadow-md transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) whitespace-nowrap min-w-20 text-center yunui-accent-bg yunui-accent-on",
                children: signUp
              }
            )
          ] }),
          variant === "public" && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => setMenuOpen((o) => !o),
              className: "@min-[720px]/yunui-nav:hidden w-9 h-9 rounded-full flex items-center justify-center hover:bg-foreground/5 transition-colors",
              "aria-label": menuLabel,
              "aria-expanded": menuOpen,
              children: menuOpen ? /* @__PURE__ */ jsx(X, { className: "w-5 h-5" }) : /* @__PURE__ */ jsx(Menu, { className: "w-5 h-5" })
            }
          )
        ] }),
        variant === "public" && menuOpen && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("div", { className: "@min-[720px]/yunui-nav:hidden fixed inset-0 -z-10", "aria-hidden": "true", onClick: () => setMenuOpen(false) }),
          /* @__PURE__ */ jsxs("div", { className: "@min-[720px]/yunui-nav:hidden absolute top-full left-0 right-0 mt-3 p-2 bg-popover border border-border rounded-2xl shadow-lg shadow-black/5 flex flex-col gap-0.5", children: [
            mobileMenuHeader,
            links.map((link, index) => /* @__PURE__ */ jsx(
              Link,
              {
                href: link.href,
                onClick: () => setMenuOpen(false),
                className: `px-4 py-2.5 rounded-xl text-sm transition-colors hover:bg-foreground/5 ${isActive(link.href) ? "text-foreground font-medium" : "text-muted-foreground"}`,
                children: link.label
              },
              `${index}:${link.href}:${link.label}`
            )),
            /* @__PURE__ */ jsx("div", { className: "my-1 border-t border-border" }),
            mobileMenuFooter ?? (languageSwitcher && /* @__PURE__ */ jsx("div", { className: "px-2 py-1.5", children: languageSwitcher })),
            !account && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(
                Link,
                {
                  href: loginHref,
                  onClick: () => setMenuOpen(false),
                  className: "px-4 py-2.5 rounded-xl text-sm text-muted-foreground transition-colors hover:bg-foreground/5",
                  children: signIn
                }
              ),
              /* @__PURE__ */ jsx(
                Link,
                {
                  href: signupHref,
                  onClick: () => setMenuOpen(false),
                  className: "mt-0.5 px-4 py-2.5 rounded-xl text-sm font-medium text-center bg-foreground text-background hover:bg-foreground/90 transition-colors yunui-accent-bg yunui-accent-on",
                  children: signUp
                }
              )
            ] })
          ] })
        ] })
      ]
    }
  );
}
var navbar_default = Navbar;

export { Navbar, navbar_default as default };
//# sourceMappingURL=navbar.js.map
//# sourceMappingURL=navbar.js.map
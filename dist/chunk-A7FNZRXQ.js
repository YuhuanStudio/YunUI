"use client";
import { ThemeToggle } from './chunk-D5XE3X2D.js';
import { cn } from './chunk-VSS7ASN2.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { useState, useMemo, useEffect } from 'react';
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
var GithubIcon = () => /* @__PURE__ */ jsx("svg", { className: "w-4 h-4", viewBox: "0 0 24 24", fill: "currentColor", children: /* @__PURE__ */ jsx("path", { d: "M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" }) });
var InstagramIcon = () => /* @__PURE__ */ jsx("svg", { className: "w-4 h-4", viewBox: "0 0 24 24", fill: "currentColor", children: /* @__PURE__ */ jsx("path", { d: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" }) });
var DiscordIcon = () => /* @__PURE__ */ jsx("svg", { className: "w-4 h-4", viewBox: "0 0 24 24", fill: "currentColor", children: /* @__PURE__ */ jsx("path", { d: "M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" }) });
var SECTION_COLUMNS = {
  1: "md:grid-cols-2",
  2: "md:grid-cols-3",
  3: "md:grid-cols-4",
  4: "md:grid-cols-5"
};
function Footer({
  appName,
  logoSrc = "/favicon.ico",
  homeHref = "/",
  tagline,
  sections = [],
  social = [],
  copyright
}) {
  const { Link, Image } = useYunUI();
  const columns = SECTION_COLUMNS[sections.length] ?? "md:grid-cols-4";
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  const copyrightText = copyright ?? `\xA9 ${year} ${appName}. All rights reserved.`;
  return /* @__PURE__ */ jsx("footer", { className: "mt-auto py-6 px-6", children: /* @__PURE__ */ jsx("div", { className: "max-w-6xl mx-auto", children: /* @__PURE__ */ jsxs("div", { className: "card p-6", children: [
    /* @__PURE__ */ jsxs("div", { className: `grid grid-cols-2 ${columns} gap-6`, children: [
      /* @__PURE__ */ jsxs("div", { className: "col-span-2 md:col-span-1", children: [
        /* @__PURE__ */ jsxs(Link, { href: homeHref, className: "flex items-center gap-2 mb-2", children: [
          /* @__PURE__ */ jsx(Image, { src: logoSrc, alt: "", width: 24, height: 24 }),
          /* @__PURE__ */ jsx("span", { className: "font-semibold", children: appName })
        ] }),
        tagline && /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: tagline })
      ] }),
      sections.map((section, sectionIndex) => /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h2", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2", children: section.title }),
        /* @__PURE__ */ jsx("ul", { className: "space-y-1.5 text-sm", children: section.links.map((link, linkIndex) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { href: link.href, className: "text-muted-foreground hover:text-foreground inline-block py-1 transition-colors", children: link.label }) }, `${sectionIndex}:${linkIndex}:${link.href}:${link.label}`)) })
      ] }, `${sectionIndex}:${section.title}`))
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-5 pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsx("span", { children: copyrightText }),
      /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2", children: social.map((link, index) => /* @__PURE__ */ jsx(
        "a",
        {
          href: link.href,
          target: link.href.startsWith("/") || link.href.startsWith("mailto:") ? void 0 : "_blank",
          rel: link.href.startsWith("/") || link.href.startsWith("mailto:") ? void 0 : "noopener noreferrer",
          className: "text-muted-foreground hover:text-foreground -m-1 inline-flex items-center justify-center p-2 transition-colors",
          "aria-label": link.label,
          children: link.icon
        },
        `${index}:${link.label}:${link.href}`
      )) })
    ] })
  ] }) }) });
}
var probability = (logprob) => Number.isFinite(logprob) ? Math.min(1, Math.max(0, Math.exp(logprob))) : 0;
function confidenceBand(logprob) {
  const p = probability(logprob);
  return p >= 0.9 ? "high" : p >= 0.5 ? "medium" : p >= 0.2 ? "low" : "veryLow";
}
function summarizeConfidence(tokens, lowestCount = 3) {
  if (tokens.length === 0) return { count: 0, meanProbability: null, below50: 0, lowest: [] };
  let sum = 0;
  let below = 0;
  for (const t of tokens) {
    const p = probability(t.logprob);
    sum += p;
    if (p < 0.5) below += 1;
  }
  const lowest = tokens.map((t, i) => [i, t.logprob]).sort((a, b) => a[1] - b[1]).slice(0, lowestCount).map(([i]) => i);
  return { count: tokens.length, meanProbability: sum / tokens.length, below50: below, lowest };
}
var BAND_STYLE = {
  high: void 0,
  medium: "underline decoration-(--border-strong) decoration-dotted underline-offset-4",
  low: "bg-[color-mix(in_srgb,var(--warning)_20%,transparent)]",
  veryLow: "bg-[color-mix(in_srgb,var(--error)_26%,transparent)]"
};
function TokenConfidence({ tokens, labels, maxTokens = 4e3, className }) {
  const shown = tokens.slice(0, maxTokens);
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "token-confidence", className: cn("rounded-2xl bg-(--bg-elevated) px-4 py-3", className), children: [
    /* @__PURE__ */ jsxs("header", { className: "mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 text-base font-semibold", children: labels.title }),
      /* @__PURE__ */ jsx("p", { className: "m-0 text-xs tabular-nums text-muted-foreground", children: labels.summary })
    ] }),
    /* @__PURE__ */ jsx("p", { className: "m-0 whitespace-pre-wrap break-words text-[13px] leading-7", "data-testid": "token-confidence-text", children: shown.map((t, i) => {
      const band = confidenceBand(t.logprob);
      const p = probability(t.logprob);
      return /* @__PURE__ */ jsx(
        "span",
        {
          "data-band": band,
          title: labels.describe(t, p),
          className: cn("rounded-sm", BAND_STYLE[band]),
          children: t.token
        },
        i
      );
    }) }),
    /* @__PURE__ */ jsx("ul", { className: "m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-muted-foreground", children: ["high", "medium", "low", "veryLow"].map((band) => /* @__PURE__ */ jsxs("li", { className: "inline-flex items-center gap-1.5", children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("inline-block size-3 rounded-sm border border-border", BAND_STYLE[band]) }),
      labels.legend[band]
    ] }, band)) }),
    labels.note != null && /* @__PURE__ */ jsx("p", { className: "m-0 mt-2 text-xs text-muted-foreground", children: labels.note })
  ] });
}

export { DiscordIcon, Footer, GithubIcon, InstagramIcon, Navbar, TokenConfidence, confidenceBand, probability, summarizeConfidence };
//# sourceMappingURL=chunk-A7FNZRXQ.js.map
//# sourceMappingURL=chunk-A7FNZRXQ.js.map
"use client";
import { formatDate } from './chunk-4PBFH7PA.js';
import { Badge } from './chunk-SP7DUSTN.js';
import { Card } from './chunk-BCDUBSGT.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { Calendar, Clock, User } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function BlogCard({
  title,
  description,
  date,
  author,
  category,
  tags,
  readingTime,
  coverImage,
  url,
  variant = "default",
  locale
}) {
  const { Link } = useYunUI();
  const formattedDate = date ? formatDate(date, locale) : null;
  const isFeatured = variant === "featured";
  return /* @__PURE__ */ jsxs(Card, { hover: true, className: `group relative overflow-hidden h-full flex flex-col ${isFeatured ? "md:col-span-2" : ""}`, children: [
    /* @__PURE__ */ jsx(Link, { href: url, "aria-label": title, className: "absolute inset-0 z-0 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[inherit]" }),
    /* @__PURE__ */ jsx("div", { className: "aspect-video w-full overflow-hidden bg-muted flex-shrink-0", children: coverImage ? /* @__PURE__ */ jsx(
      "img",
      {
        src: coverImage,
        alt: title,
        className: "w-full h-full object-cover transition-transform duration-(--dur-slow) group-hover:scale-105"
      }
    ) : /* @__PURE__ */ jsx("div", { className: "w-full h-full flex items-center justify-center text-muted-foreground/30", children: /* @__PURE__ */ jsx("svg", { className: "w-12 h-12", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 1.5, d: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" }) }) }) }),
    /* @__PURE__ */ jsxs("div", { className: "p-5 flex flex-col flex-grow", children: [
      category && /* @__PURE__ */ jsx(Badge, { variant: "info", className: "mb-3 self-start", children: category }),
      /* @__PURE__ */ jsx("h2", { className: "font-semibold text-lg mb-2 line-clamp-2", children: title }),
      description && /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mb-4 line-clamp-2 flex-grow", children: description }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-4 text-xs text-muted-foreground mt-auto", children: [
        formattedDate && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(Calendar, { size: 12 }),
          formattedDate
        ] }),
        readingTime && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(Clock, { size: 12 }),
          readingTime,
          " min read"
        ] }),
        author?.name && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(User, { size: 12 }),
          author.name
        ] })
      ] }),
      tags && tags.length > 0 && /* @__PURE__ */ jsx("div", { className: "relative z-10 flex flex-wrap gap-1 mt-3", children: tags.slice(0, 3).map((tag) => /* @__PURE__ */ jsxs(
        Link,
        {
          href: `/blog?tag=${tag}`,
          className: "text-xs bg-muted px-2 py-0.5 rounded hover:bg-muted/80 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring",
          children: [
            "#",
            tag
          ]
        },
        tag
      )) })
    ] })
  ] });
}

export { BlogCard };
//# sourceMappingURL=chunk-Q2GKZSU3.js.map
//# sourceMappingURL=chunk-Q2GKZSU3.js.map
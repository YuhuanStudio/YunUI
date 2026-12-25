"use client";
import { formatDate } from './chunk-4PBFH7PA.js';
import { Card } from './chunk-D7ROWNKN.js';
import { Badge } from './chunk-4ZX2OXC5.js';
import { useYunUI } from './chunk-EEWQJM6B.js';
import { Newspaper, Calendar, Clock, User } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var blogTagClass = "inline-flex h-6 max-w-full items-center truncate rounded-full bg-hover px-2.5 text-xs text-soft transition-colors hover:bg-selected hover:text-foreground focus-ring";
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
  locale,
  labels
}) {
  const { Link } = useYunUI();
  const formattedDate = date ? formatDate(date, locale) : null;
  const isFeatured = variant === "featured";
  return /* @__PURE__ */ jsxs(Card, { hover: true, className: `group relative overflow-hidden h-full flex flex-col ${isFeatured ? "md:col-span-2" : ""}`, children: [
    /* @__PURE__ */ jsx(Link, { href: url, "aria-label": title, className: "absolute inset-0 z-0 rounded-[inherit] focus-ring" }),
    /* @__PURE__ */ jsx("div", { className: "aspect-video w-full shrink-0 overflow-hidden bg-muted", children: coverImage ? /* @__PURE__ */ jsx(
      "img",
      {
        src: coverImage,
        loading: "lazy",
        decoding: "async",
        alt: "",
        className: "h-full w-full object-cover transition-transform duration-(--dur-slow) group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
      }
    ) : /* @__PURE__ */ jsx("div", { className: "flex h-full w-full items-center justify-center text-faint", children: /* @__PURE__ */ jsx(Newspaper, { size: 32, "aria-hidden": true }) }) }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-grow flex-col p-4", children: [
      category && /* @__PURE__ */ jsx(Badge, { className: "mb-2 self-start", children: category }),
      /* @__PURE__ */ jsx("h2", { title, className: "mb-1 line-clamp-2 break-words text-base font-semibold", children: title }),
      description && /* @__PURE__ */ jsx("p", { className: "mb-3 line-clamp-2 text-ui text-muted-foreground", children: description }),
      /* @__PURE__ */ jsxs("div", { className: "mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground", children: [
        formattedDate && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(Calendar, { size: 12 }),
          formattedDate
        ] }),
        !!readingTime && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(Clock, { size: 12 }),
          labels?.readingTime?.(readingTime) ?? `${readingTime} min read`
        ] }),
        author?.name && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(User, { size: 12 }),
          author.name
        ] })
      ] }),
      tags && tags.length > 0 && /* @__PURE__ */ jsx("div", { className: "relative z-10 flex flex-wrap gap-1 mt-3", children: tags.slice(0, 3).map((tag) => /* @__PURE__ */ jsxs(
        Link,
        {
          href: `/blog?tag=${encodeURIComponent(tag)}`,
          className: blogTagClass,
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

export { BlogCard, blogTagClass };
//# sourceMappingURL=chunk-D72UVP7P.js.map
//# sourceMappingURL=chunk-D72UVP7P.js.map
"use client";
import { formatLongDate } from './chunk-4PBFH7PA.js';
import { Avatar, AvatarImage, AvatarFallback } from './chunk-KFC22SD5.js';
import { Badge } from './chunk-KOVRVDTN.js';
import { Calendar, Clock } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function BlogPostHeader({
  title,
  description,
  date,
  author,
  category,
  tags,
  readingTime,
  coverImage
}) {
  const formattedDate = date ? formatLongDate(date) : null;
  return /* @__PURE__ */ jsxs("header", { className: "mb-12", children: [
    category && /* @__PURE__ */ jsx(Badge, { variant: "info", className: "mb-4", children: category }),
    /* @__PURE__ */ jsx("h1", { className: "heading-xl mb-4", children: title }),
    description && /* @__PURE__ */ jsx("p", { className: "text-xl text-muted-foreground mb-6", children: description }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-6 text-sm text-muted-foreground mb-6", children: [
      author?.name && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxs(Avatar, { className: "h-8 w-8", children: [
          author.avatar && /* @__PURE__ */ jsx(AvatarImage, { src: author.avatar, alt: author.name }),
          /* @__PURE__ */ jsx(AvatarFallback, { children: author.name[0] })
        ] }),
        /* @__PURE__ */ jsx("div", { children: author.url ? /* @__PURE__ */ jsx("a", { href: author.url, className: "hover:text-foreground font-medium", children: author.name }) : /* @__PURE__ */ jsx("span", { className: "font-medium", children: author.name }) })
      ] }),
      formattedDate && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
        /* @__PURE__ */ jsx(Calendar, { size: 14 }),
        formattedDate
      ] }),
      readingTime && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
        /* @__PURE__ */ jsx(Clock, { size: 14 }),
        readingTime,
        " min read"
      ] })
    ] }),
    coverImage && /* @__PURE__ */ jsx("div", { className: "aspect-video w-full overflow-hidden rounded-xl mb-8 bg-muted", children: /* @__PURE__ */ jsx("img", { src: coverImage, alt: title, className: "w-full h-full object-cover" }) }),
    tags && tags.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: tags.map((tag) => /* @__PURE__ */ jsxs(
      "a",
      {
        href: `/blog?tag=${tag}`,
        className: "text-xs bg-muted px-2 py-1 rounded hover:bg-selected transition-colors",
        children: [
          "#",
          tag
        ]
      },
      tag
    )) })
  ] });
}

export { BlogPostHeader };
//# sourceMappingURL=chunk-B36OOVER.js.map
//# sourceMappingURL=chunk-B36OOVER.js.map
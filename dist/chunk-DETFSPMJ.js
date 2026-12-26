"use client";
import { blogTagClass } from './chunk-3T3NVNTL.js';
import { Avatar, AvatarImage, AvatarFallback } from './chunk-QTCHCCS3.js';
import { formatLongDate } from './chunk-Q2JSJOCC.js';
import { Badge } from './chunk-4ZX2OXC5.js';
import { useYunUI } from './chunk-5BLBDAAO.js';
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
  coverImage,
  locale,
  labels
}) {
  const { Link } = useYunUI();
  const formattedDate = date ? formatLongDate(date, locale) : null;
  return /* @__PURE__ */ jsxs("header", { className: "mb-8", children: [
    category && /* @__PURE__ */ jsx(Badge, { className: "mb-3", children: category }),
    /* @__PURE__ */ jsx("h1", { className: "heading-xl mb-3 break-words", children: title }),
    description && /* @__PURE__ */ jsx("p", { className: "mb-4 text-base text-muted-foreground", children: description }),
    /* @__PURE__ */ jsxs("div", { className: "mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-ui text-muted-foreground", children: [
      author?.name && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxs(Avatar, { className: "size-6", children: [
          author.avatar && /* @__PURE__ */ jsx(AvatarImage, { src: author.avatar, alt: author.name }),
          /* @__PURE__ */ jsx(AvatarFallback, { className: "text-2xs", children: author.name[0] })
        ] }),
        /* @__PURE__ */ jsx("div", { children: author.url ? /* @__PURE__ */ jsx("a", { href: author.url, className: "rounded-sm font-medium text-soft hover:text-foreground focus-ring", children: author.name }) : /* @__PURE__ */ jsx("span", { className: "font-medium", children: author.name }) })
      ] }),
      formattedDate && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
        /* @__PURE__ */ jsx(Calendar, { size: 14 }),
        /* @__PURE__ */ jsx("span", { suppressHydrationWarning: true, children: formattedDate })
      ] }),
      !!readingTime && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
        /* @__PURE__ */ jsx(Clock, { size: 14 }),
        labels?.readingTime?.(readingTime) ?? `${readingTime} min read`
      ] })
    ] }),
    coverImage && /* @__PURE__ */ jsx("div", { className: "aspect-video w-full overflow-hidden mb-6 rounded-2xl bg-muted", children: /* @__PURE__ */ jsx("img", { src: coverImage, alt: "", className: "w-full h-full object-cover" }) }),
    tags && tags.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-x-3", children: tags.map((tag) => /* @__PURE__ */ jsxs(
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
  ] });
}

export { BlogPostHeader };
//# sourceMappingURL=chunk-DETFSPMJ.js.map
//# sourceMappingURL=chunk-DETFSPMJ.js.map
"use client";

import { Card } from "../primitives/card";
import { Badge } from "../primitives/badge";
import { Calendar, Clock, Newspaper, User } from "lucide-react";
import { formatDate } from "../lib/format-date";
import { useYunUI } from "../adapters/context";

interface BlogCardProps {
  /** Post title. */
  title: string;
  /** Short excerpt/summary. */
  description?: string;
  /** Publish date (ISO string); formatted via `locale`. */
  date?: string;
  /** Post author (name shown in the meta row). */
  author?: {
    name?: string;
    avatar?: string;
    url?: string;
  };
  /** Category label shown as a badge. */
  category?: string;
  /** Tag list (first 3 rendered as clickable chips). */
  tags?: string[];
  /** Estimated reading time in minutes. */
  readingTime?: number;
  /** Cover image URL; a placeholder icon is shown when absent. */
  coverImage?: string;
  /** Destination the card links to. */
  url: string;
  /** Layout: `default` or `featured` (spans 2 columns on `md`+). */
  variant?: "default" | "featured";
  /** Locale for the date; defaults to a stable "en-US" (SSR-safe). */
  locale?: string;
  /** Replaces the English words the card writes. */
  labels?: BlogLabels;
}

export interface BlogLabels {
  /** @defaultValue `${minutes} min read` */
  readingTime?: (minutes: number) => string;
}

/** A tag that goes somewhere: quiet words in a 24px target, so the category keeps the only pill. Shared with `BlogPostHeader`. */
export const blogTagClass =
  "inline-flex h-6 max-w-full items-center truncate rounded-full text-xs text-muted-foreground transition-colors hover:text-foreground focus-ring";

/** Blog post preview card with cover image, category, meta (date/reading time/author), and tags. */
export function BlogCard({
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
  labels,
}: BlogCardProps) {
  const { Link } = useYunUI();
  const formattedDate = date
    ? formatDate(date, locale)
    : null;

  const isFeatured = variant === "featured";

  return (
    <Card hover className={`group relative overflow-hidden h-full flex flex-col ${isFeatured ? "md:col-span-2" : ""}`}>
      {/* Stretched link covers the whole card for the main navigation, so the
          card body isn't an interactive element wrapping other interactive
          elements (the tag chips below sit above it via z-10). */}
      <Link href={url} aria-label={title} className="absolute inset-0 z-0 rounded-[inherit] focus-ring-inset" />
        {/* Cover Image - always render with fixed aspect ratio */}
        <div className="aspect-video w-full shrink-0 overflow-hidden bg-muted">
          {coverImage ? (
            <img
              src={coverImage}
              loading="lazy"
              decoding="async"
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-faint">
              <Newspaper size={32} aria-hidden />
            </div>
          )}
        </div>

        <div className="flex flex-grow flex-col p-4">
          {/* Category */}
          {category && (
            <Badge className="mb-2 self-start">
              {category}
            </Badge>
          )}

          {/* Title */}
          <h2 title={title} className="mb-1 line-clamp-2 break-words text-base font-semibold">{title}</h2>

          {/* Description */}
          {description && <p className="mb-3 line-clamp-2 text-ui text-muted-foreground">{description}</p>}

          {/* Meta */}
          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {formattedDate && (
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                {/* a moment may fall on another day in the reader\'s zone than in the server\'s */}
                <span suppressHydrationWarning>{formattedDate}</span>
              </span>
            )}

            {!!readingTime && (
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {labels?.readingTime?.(readingTime) ?? `${readingTime} min read`}
              </span>
            )}

            {author?.name && (
              <span className="flex items-center gap-1">
                <User size={12} />
                {author.name}
              </span>
            )}
          </div>

          {/* Tags — sit above the stretched link (z-10) and route through the
              adapter Link instead of a full-page reload. */}
          {tags && tags.length > 0 && (
            <div className="relative z-10 mt-2 flex flex-wrap gap-x-3">
              {tags.slice(0, 3).map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?tag=${encodeURIComponent(tag)}`}
                  className={blogTagClass}
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </div>
      </Card>
  );
}

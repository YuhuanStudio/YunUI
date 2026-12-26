"use client";

import { Calendar, Clock, User } from "lucide-react";
import { Badge } from "../primitives/badge";
import { Avatar, AvatarImage, AvatarFallback } from "../primitives/avatar";
import { useYunUI } from "../adapters/context";
import { blogTagClass, type BlogLabels } from "./blog-card";
import { formatLongDate } from "../lib/format-date";

interface BlogPostHeaderProps {
  title: string;
  description?: string;
  date?: string;
  author?: {
    name?: string;
    avatar?: string;
    url?: string;
  };
  category?: string;
  tags?: string[];
  readingTime?: number;
  coverImage?: string;
  /** Locale for the date; defaults to a stable "en-US" (SSR-safe). */
  locale?: string;
  /** Replaces the English words the header writes. */
  labels?: BlogLabels;
}

export function BlogPostHeader({
  title,
  description,
  date,
  author,
  category,
  tags,
  readingTime,
  coverImage,
  locale,
  labels,
}: BlogPostHeaderProps) {
  const { Link } = useYunUI();
  const formattedDate = date
    ? formatLongDate(date, locale)
    : null;

  return (
    <header className="mb-8">
      {/* Category */}
      {category && (
        <Badge className="mb-3">
          {category}
        </Badge>
      )}

      {/* Title */}
      <h1 className="heading-xl mb-3 break-words">{title}</h1>

      {/* Description */}
      {description && <p className="mb-4 text-base text-muted-foreground">{description}</p>}

      {/* Meta Row */}
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-ui text-muted-foreground">
        {/* Author */}
        {author?.name && (
          <div className="flex items-center gap-2">
            <Avatar className="size-6">
              {author.avatar && <AvatarImage src={author.avatar} alt={author.name} />}
              <AvatarFallback className="text-2xs">{author.name[0]}</AvatarFallback>
            </Avatar>
            <div>
              {author.url ? (
                <a href={author.url} className="rounded-sm font-medium text-soft hover:text-foreground focus-ring">
                  {author.name}
                </a>
              ) : (
                <span className="font-medium">{author.name}</span>
              )}
            </div>
          </div>
        )}

        {/* Date */}
        {formattedDate && (
          <span className="flex items-center gap-1">
            <Calendar size={14} />
            <span suppressHydrationWarning>{formattedDate}</span>
          </span>
        )}

        {/* Reading Time */}
        {!!readingTime && (
          <span className="flex items-center gap-1">
            <Clock size={14} />
            {labels?.readingTime?.(readingTime) ?? `${readingTime} min read`}
          </span>
        )}
      </div>

      {/* Cover Image */}
      {coverImage && (
        <div className="aspect-video w-full overflow-hidden mb-6 rounded-2xl bg-muted">
          <img src={coverImage} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      {/* Tags */}
      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-x-3">
          {tags.map((tag) => (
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
    </header>
  );
}

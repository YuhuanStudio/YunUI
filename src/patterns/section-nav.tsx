"use client";

import { glide } from "../lib/glide";
import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { cn } from "../lib/cn";
import { focusTarget } from "../lib/focus-target";
import { prefersReducedMotion } from "../lib/motion-env";
import { NavStateIndicator } from "./nav-state-indicator";
import { useSlidingPill } from "../lib/use-sliding-pill";

export interface SectionNavItem {
  /** Element id to scroll to; also the observed target. */
  id: string;
  label: string;
  /** Shown right-aligned — how many things are in the section. */
  count?: number;
  /** How deep the section sits under the one above: indented one step a level. @defaultValue 0 */
  level?: number;
}

export interface SectionNavProps {
  items: SectionNavItem[];
  /** Offset in px for a fixed header, used when scrolling and when spying. */
  offset?: number;
  /** Accessible name for the nav landmark — localize it. @defaultValue "Sections" */
  label?: string;
  /**
   * The address of each link, for a host whose router lives in the hash. A plain press then scrolls to the section
   * itself and leaves the address alone; a press with a modifier still opens this address elsewhere.
   * @defaultValue `#id`
   */
  hrefFor?: (id: string) => string;
  /** A plain press on an item. `event.preventDefault()` takes the jump over: nothing else is done. */
  onNavigate?: (id: string, event: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}

/**
 * In-page section navigator with scroll spy.
 *
 * Written because a digest can run to forty entries across nine sections, and
 * without this the only way to reach 產業動態 is to scroll past everything
 * before it. Distinct from `Sidebar`, which is site navigation (brand, logo, routes):
 * this covers "navigate within one long page". Upstreamed from YunNEWS, where
 * it was written to library standards from the start.
 *
 * IntersectionObserver rather than a scroll handler: a scroll listener fires on
 * every frame and has to measure each section's box, which is the same work the
 * browser has already done.
 */
export function SectionNav({ items, offset = 112, label = "Sections", hrefFor, onNavigate, className }: SectionNavProps) {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null);

  const pill = useSlidingPill<HTMLUListElement, HTMLLIElement>(".nav-item.active", [active, items.length]);
  // Hosts pass the list inline; observe again only when the ids change.
  const ids = items.map((item) => item.id).join("\n");
  const nested = items.some((item) => item.level);

  const press = (id: string, event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    onNavigate?.(id, event);
    if (event.defaultPrevented) return;
    if (!hrefFor) return glide(event);
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    focusTarget(target);
    // the element's own `scroll-margin-top` is honoured, as a jump to its `#id` would
    target.scrollIntoView?.({ block: "start", behavior: prefersReducedMotion() ? "instant" : "smooth" });
  };

  useEffect(() => {
    if (!ids) return;

    // Sections that hold one another: a change names only what changed, so what is in the band is kept.
    const inBand = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        if (nested) {
          for (const e of entries) e.isIntersecting ? inBand.add(e.target) : inBand.delete(e.target);
          // a section gives way to one inside it, or a parent would stay chosen all through its parts
          const top = [...inBand]
            .filter((el) => ![...inBand].some((other) => other !== el && el.contains(other)))
            .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
          if (top) setActive(top.id);
          return;
        }
        // The topmost section currently intersecting wins. Taking the first
        // *entry* instead would follow whichever one happened to change state,
        // so scrolling up would highlight the section being left.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      {
        // Shrink the viewport to a band just under the header: without it a
        // section counts as visible while it is still behind the navbar.
        rootMargin: `-${offset}px 0px -55% 0px`,
        threshold: 0,
      }
    );

    for (const id of ids.split("\n")) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids, offset, nested]);

  if (items.length === 0) return null;

  return (
    <nav aria-label={label} className={className}>
      <ul ref={pill.containerRef} className="relative m-0 flex list-none flex-col gap-0.5 p-0">
        <li ref={pill.pillRef} aria-hidden="true" role="presentation" className="yunui-slider-pill is-nav-bg" data-ready="false" />
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={hrefFor ? hrefFor(item.id) : `#${item.id}`}
                onClick={(event) => press(item.id, event)}
                style={item.level ? ({ "--nav-depth": item.level } as CSSProperties) : undefined}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "nav-item justify-between gap-2",
                  isActive && "active",
                )}
              >
                <NavStateIndicator active={isActive} />
                <span className="truncate" title={item.label}>{item.label}</span>
                {item.count !== undefined && (
                  <span
                    // No opacity modifier. --text-tertiary passes AA on its own; the
                    // same colour at 60% is 2.31:1, which does not. Selected vs not is
                    // carried by weight and the rail, which cost no contrast.
                    className={cn(
                      "shrink-0 text-2xs tabular-nums",
                      isActive ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {item.count}
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

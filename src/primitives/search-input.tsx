"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { cn } from "../lib/cn";

interface SearchInputProps
    extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "type" | "size"> {
    /** Current query (controlled). */
    value?: string;
    /** Called with the new query string — also called with `""` when cleared. */
    onChange?: (value: string) => void;
    /** Show a clear (×) button while there's a value. @defaultValue true */
    clearable?: boolean;
    /** Accessible label for the clear button (English default). */
    clearLabel?: string;
    /** Field size — `sm` for toolbars/dropdowns, `md` standalone. @defaultValue "md" */
    size?: "sm" | "md";
}

/**
 * Canonical search field: a leading magnifier with the right padding so typed
 * text never sits under the icon, plus an optional clear (×) button. `onChange`
 * receives the string directly (ergonomic for filtering), and the clear button
 * fires `onChange("")`. Use this instead of hand-rolling `<input> + absolute icon`.
 */
export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
    ({ className, value, onChange, clearable = true, clearLabel, disabled, size = "md", ...props }, ref) => {
        // Internal ref so the clear button can restore focus, while still
        // forwarding the node to a caller-provided ref.
        const innerRef = React.useRef<HTMLInputElement>(null);
        const setRef = React.useCallback(
            (node: HTMLInputElement | null) => {
                innerRef.current = node;
                if (typeof ref === "function") ref(node);
                else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
            },
            [ref]
        );
        const showClear = clearable && !!value && !disabled;
        const handleClear = () => {
            onChange?.("");
            innerRef.current?.focus();
        };
        const sm = size === "sm";
        return (
            <div className="relative">
                <Search
                    aria-hidden="true"
                    className={cn(
                        "absolute top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none",
                        sm ? "left-2.5" : "left-3"
                    )}
                />
                {/* type="text" + role="searchbox" deliberately: type="search" adds a
                    native clear (×) decoration that would collide with our own button. */}
                <input
                    ref={setRef}
                    type="text"
                    role="searchbox"
                    // Fall back to the placeholder as the accessible name when the
                    // host doesn't pass an explicit aria-label (spread below wins).
                    aria-label={props.placeholder}
                    value={value}
                    onChange={(e) => onChange?.(e.target.value)}
                    disabled={disabled}
                    className={cn(
                        "w-full bg-background border border-border text-base md:text-sm outline-none transition-colors",
                        "placeholder:text-muted-foreground",
                        "focus:border-ring focus:ring-2 focus:ring-ring/20",
                        "disabled:opacity-50 disabled:cursor-not-allowed",
                        sm ? "h-8 rounded-lg pl-8" : "h-10 rounded-xl pl-10",
                        sm ? (showClear ? "pr-8" : "pr-3") : showClear ? "pr-10" : "pr-4",
                        className
                    )}
                    {...props}
                />
                {showClear && (
                    <button
                        type="button"
                        onClick={handleClear}
                        aria-label={clearLabel ?? "Clear search"}
                        className={cn(
                            "absolute top-1/2 -translate-y-1/2 rounded-md p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            sm ? "right-1.5" : "right-2.5"
                        )}
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>
        );
    }
);
SearchInput.displayName = "SearchInput";

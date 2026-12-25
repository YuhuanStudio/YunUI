"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { cn } from "../lib/cn";
import { fieldClass, IconAction } from "./parts";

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
                        "absolute top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none",
                        sm ? "left-2 size-3.5" : "left-3 size-4"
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
                        fieldClass({ size }),
                        sm ? "pl-7" : "pl-9",
                        showClear && (sm ? "pr-7" : "pr-9"),
                        className
                    )}
                    {...props}
                />
                {showClear && (
                    <IconAction label={clearLabel ?? "Clear search"} onClick={handleClear} className={cn("absolute top-1/2 -translate-y-1/2", sm ? "right-0.5" : "right-1.5")}>
                        <X aria-hidden />
                    </IconAction>
                )}
            </div>
        );
    }
);
SearchInput.displayName = "SearchInput";

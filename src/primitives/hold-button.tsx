"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export interface HoldButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
    /** Called once the button has been held for `duration` ms without letting go. */
    onHold: () => void;
    /** How long it must be held, in ms. @defaultValue 3000 */
    duration?: number;
    /** Visual style, as Button. @defaultValue "secondary" */
    variant?: "secondary" | "ghost" | "outline" | "destructive";
    /** Size, as Button. @defaultValue "md" */
    size?: "sm" | "md" | "lg";
}

const VARIANT = { secondary: "btn-secondary", ghost: "btn-ghost", outline: "btn-outline", destructive: "btn-red" } as const;
const SIZE = { sm: "btn-sm", md: "", lg: "btn-lg" } as const;

/**
 * A button for a step that should not happen by a slip — giving up, ending early, wiping: it acts only after
 * being held (pointer, or Space / Enter) for `duration`, and fills from the left while held; letting go early
 * cancels. Under reduced motion the fill steps instead of sliding, and the hold is still required.
 */
export const HoldButton = React.forwardRef<HTMLButtonElement, HoldButtonProps>(
    ({ onHold, duration = 3000, variant = "secondary", size = "md", className, children, disabled, onPointerDown, onPointerUp, onPointerCancel, onLostPointerCapture, onKeyDown, onKeyUp, onBlur, onContextMenu, ...props }, ref) => {
        const [holding, setHolding] = React.useState(false);
        const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
        const fire = React.useRef(onHold);
        fire.current = onHold;

        const stop = React.useCallback(() => {
            if (timer.current) clearTimeout(timer.current);
            timer.current = null;
            setHolding(false);
        }, []);
        const start = React.useCallback(() => {
            if (disabled || timer.current) return;
            setHolding(true);
            timer.current = setTimeout(() => {
                timer.current = null;
                setHolding(false);
                fire.current();
            }, duration);
        }, [disabled, duration]);
        React.useEffect(() => stop, [stop]);
        // turned off while held: the step must not happen
        React.useEffect(() => {
            if (disabled) stop();
        }, [disabled, stop]);

        return (
            <button
                ref={ref}
                type="button"
                disabled={disabled}
                data-holding={holding || undefined}
                className={cn("btn relative overflow-hidden select-none touch-none", VARIANT[variant], SIZE[size], className)}
                // the host's handlers run too: passing one must not switch off the cancel
                onPointerDown={(e) => {
                    onPointerDown?.(e);
                    if (e.button !== 0) return;
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    start();
                }}
                onPointerUp={(e) => (onPointerUp?.(e), stop())}
                onPointerCancel={(e) => (onPointerCancel?.(e), stop())}
                onLostPointerCapture={(e) => (onLostPointerCapture?.(e), stop())}
                onKeyDown={(e) => {
                    onKeyDown?.(e);
                    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                        e.preventDefault();
                        start();
                    }
                }}
                onKeyUp={(e) => {
                    onKeyUp?.(e);
                    if (e.key === " " || e.key === "Enter") stop();
                }}
                onBlur={(e) => (onBlur?.(e), stop())}
                onContextMenu={(e) => (onContextMenu?.(e), e.preventDefault())}
                {...props}
            >
                <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-0 bg-current opacity-15 motion-reduce:transition-none"
                    style={{
                        width: holding ? "100%" : "0%",
                        transition: holding ? `width ${duration}ms linear` : "width 150ms ease-out",
                    }}
                />
                <span className="relative inline-flex items-center gap-2">{children}</span>
            </button>
        );
    }
);
HoldButton.displayName = "HoldButton";

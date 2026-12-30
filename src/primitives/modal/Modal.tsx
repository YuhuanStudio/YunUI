/**
 * Modal - Unified Modal Component
 *
 * A comprehensive modal component that supports all use cases:
 * - Standard content modals
 * - Modals with unsaved changes tracking
 * - Custom sizes and animations
 *
 * Features:
 * - Escape key to close (with animation)
 * - Body scroll lock when open
 * - Backdrop click to close
 * - ARIA attributes + focus trap (focus moves in on open, Tab cycles inside,
 *   focus returns to the opener on close)
 * - Optional closing animation
 * - Unsaved changes badge
 * - SSR compatible
 *
 * Choosing a dialog (so you never have to guess):
 * - `Dialog` (Radix, from the root barrel): the accessible default — focus trap,
 *   escape, scroll lock, full ARIA. Use it for general/interactive dialogs and
 *   anywhere keyboard focus containment matters.
 * - `Modal` (this): a styled, prop-driven modal (title/subtitle/footer, sizes,
 *   unsaved-changes badge) for the common app case. Manages escape, scroll-lock,
 *   backdrop, and focus-trap itself.
 * - `ConfirmModal` / `DeleteConfirmModal` / `RegenerateConfirmModal`: ready-made
 *   confirmation dialogs built on `Modal`.
 */

"use client";

import { useRef, useCallback, useEffect, useState, type ReactElement, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Badge } from "../badge";
import { IconAction } from "../parts";
import { ScrollFade } from "../scroll-fade";
import { useBodyScrollLock, useFocusTrap } from "../../lib/hooks";
import { cn } from "../../lib/cn";
import { dialogClass } from "../parts";
import { SIZE_CLASSES, Z_INDEX, ANIMATION_DURATION, DEFAULT_MAX_HEIGHT } from "./constants";
import { useOverDialog } from "./over-slot";
import { bodyTopClass, footerClass, headerClass, scrimClass, subtitleClass, titleClass, underTitleClass, useLayerEscape } from "./anatomy";
import type { ModalProps } from "./types";
import { useYunUI } from "../../adapters/context";

/** What the confirmations built on Modal need beyond its public props. */
export interface ModalShellProps extends ModalProps {
    /** `${idBase}-title` and, with `described`, `${idBase}-description`. @defaultValue "modal" */
    idBase?: string;
    described?: boolean;
    zIndex?: number;
    /** A mark before the title. */
    mark?: ReactNode;
    /** Takes focus on open instead of the first control. */
    initialFocusRef?: RefObject<HTMLElement | null>;
    /** Replaces the animated close for Escape, the backdrop and the close button. */
    onRequestClose?: () => void;
    /** Its place on the stack of a `Dialog` it may open over. Without one the window finds out itself. */
    layer?: ModalLayer;
}

export interface ModalLayer {
    /** `focus` puts the focus where the window wants it, once the layer is up. */
    window: (content: ReactElement, focus: () => void) => ReactNode;
    title: (heading: ReactElement) => ReactNode;
    description: (body: ReactElement) => ReactNode;
}

export function Modal(props: ModalProps) {
    return <ModalShell {...props} />;
}

export function ModalShell({
    isOpen,
    onClose,
    title,
    subtitle,
    children,
    footer,
    size = "lg",
    className,
    showCloseButton = true,
    isClosing: externalIsClosing,
    setIsClosing: externalSetIsClosing,
    showUnsavedBadge = false,
    maxHeight = DEFAULT_MAX_HEIGHT,
    onBackdropClick,
    idBase = "modal",
    described = false,
    zIndex = Z_INDEX.MODAL,
    mark,
    initialFocusRef,
    onRequestClose,
    layer: given,
}: ModalShellProps) {
    const Over = useOverDialog(isOpen);
    const layer: Partial<ModalLayer> | undefined = given ?? (Over && { window: (content, focus) => <Over focus={focus} title={title}>{content}</Over> });
    const t = useYunUI().useT('components.modal');
    const modalRef = useRef<HTMLDivElement>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [internalIsClosing, setInternalIsClosing] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    // Use external state if provided, otherwise use internal state
    const isClosing = externalIsClosing ?? internalIsClosing;

    // Track mounted state for SSR
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    useEffect(() => () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
    }, []);

    const latest = useRef({ isClosing, onClose, externalSetIsClosing });
    latest.current = { isClosing, onClose, externalSetIsClosing };

    const animatedClose = useCallback(() => {
        const { isClosing: closing, externalSetIsClosing: external } = latest.current;
        if (closing) return;
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        const setClosing = external ?? setInternalIsClosing;
        setClosing(true);
        timeoutRef.current = setTimeout(() => {
            latest.current.onClose();
            setClosing(false);
            timeoutRef.current = null;
        }, ANIMATION_DURATION);
    }, []);
    const handleClose = onRequestClose ?? animatedClose;

    useLayerEscape(isOpen, handleClose, modalRef);
    useBodyScrollLock(isOpen);

    // Focus management — move focus into the dialog on open, trap Tab/Shift+Tab
    // inside it, and restore focus to the opener on close (a11y: no focus escape).
    // `&& mounted` matters: the portal renders null until `mounted` is set, so
    // without it the trap is asked to install itself against a node that does
    // not exist yet.
    useFocusTrap(modalRef, isOpen && mounted);
    // After the trap, so this wins the first focus.
    useEffect(() => {
        if (isOpen && mounted) initialFocusRef?.current?.focus();
    }, [isOpen, mounted, initialFocusRef]);

    // A reopened modal starts over. Keyed on `isOpen` alone: watching the closing flag too would cancel the exit.
    useEffect(() => {
        if (!isOpen) return;
        setInternalIsClosing(false);
        setScrolled(false);
    }, [isOpen]);

    const backdrop = onBackdropClick ?? handleClose;

    // Don't render if not open or not mounted (SSR)
    if (!isOpen || !mounted) return null;

    const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.lg;

    const modalContent = (
        <div
            className={cn(
                "fixed inset-0 pointer-events-auto flex items-center justify-center p-4 transition-opacity",
                isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
            )}
            style={{ zIndex }}
            onClick={(e) => { if (e.target === e.currentTarget) backdrop(); }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${idBase}-title`}
            aria-describedby={described ? `${idBase}-description` : undefined}
        >
            <div className={cn("absolute inset-0", scrimClass)} onClick={backdrop} aria-hidden="true" />

            <div
                ref={modalRef}
                className={cn(
                    dialogClass,
                    "relative flex w-full flex-col overflow-hidden transition-[opacity,transform] duration-(--dur-fast) ease-(--ease-standard) motion-reduce:transition-none",
                    sizeClass,
                    isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100",
                    className
                )}
                style={{ maxHeight }}
                onClick={(e) => e.stopPropagation()}
                tabIndex={-1}
            >
                <div className={headerClass}>
                    {mark}
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                            {(layer?.title ?? ((heading: ReactElement) => heading))(
                                <h2 id={`${idBase}-title`} className={titleClass}>
                                    {title}
                                </h2>,
                            )}
                            {showUnsavedBadge && <Badge variant="warning">{t('unsaved')}</Badge>}
                        </div>
                        {subtitle && <p className={subtitleClass}>{subtitle}</p>}
                    </div>
                    {showCloseButton && (
                        <IconAction size="md" label={t('close')} onClick={handleClose} className="-mr-1.5">
                            <X aria-hidden />
                        </IconAction>
                    )}
                </div>

                <ScrollFade
                    className={cn("min-h-0 flex-1 px-5 pb-5", bodyTopClass(!!subtitle), underTitleClass(scrolled), mark && "pl-11")}
                    onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
                >
                    {children}
                </ScrollFade>

                {/* A host's own wrapper keeps the full width it had; loose buttons sit at the right. */}
                {footer && <div className={cn(footerClass, "[&>div:only-child]:flex-1")}>{footer}</div>}
            </div>
        </div>
    );

    return createPortal(layer?.window ? layer.window(modalContent, () => { if (!modalRef.current?.contains(document.activeElement)) (initialFocusRef?.current ?? modalRef.current)?.focus(); }) : modalContent, document.body);
}

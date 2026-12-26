/**
 * ConfirmModal - Unified Confirmation Dialog
 *
 * Provides a consistent, accessible confirmation dialog for:
 * - Delete confirmations
 * - Regenerate confirmations
 * - Any action requiring user confirmation
 *
 * Features:
 * - Variant-based styling (danger, warning, info, success)
 * - Escape key to close (with animation)
 * - Body scroll lock
 * - Backdrop click to close
 * - Accessible focus management
 * - Loading state support
 * - SSR compatible
 */

"use client";

import { useState, useEffect, useRef, useCallback, type ReactElement } from "react";
import { AlertTriangle, RefreshCw, Trash2, Info, CheckCircle } from "lucide-react";
import { Button } from "../button";
import { cn } from "../../lib/cn";
import { Z_INDEX, ANIMATION_DURATION } from "./constants";
import { ModalShell, type ModalLayer } from "./Modal";
import type { ConfirmModalProps, ConfirmModalVariant, DeleteConfirmModalProps, RegenerateConfirmModalProps } from "./types";
import { useYunUI } from "../../adapters/context";

const variantConfig: Record<ConfirmModalVariant, {
    tone: string;
    buttonVariant: "default" | "red" | "amber";
    Icon: typeof Trash2;
}> = {
    danger: { tone: "text-error", buttonVariant: "red", Icon: Trash2 },
    warning: { tone: "text-warning", buttonVariant: "amber", Icon: AlertTriangle },
    info: { tone: "text-info", buttonVariant: "default", Icon: Info },
    success: { tone: "text-success", buttonVariant: "default", Icon: CheckCircle },
};

export function ConfirmModal(props: ConfirmModalProps) {
    return <ConfirmShell {...props} />;
}

/** `ConfirmModal`, and the way onto another stack of layers that `confirm()` needs. */
export function ConfirmShell({
    isOpen,
    title,
    subtitle,
    message,
    variant = "warning",
    confirmText,
    cancelText,
    isLoading = false,
    onConfirm,
    onClose,
    className,
    icon,
    size = "sm",
    layer,
}: ConfirmModalProps & { layer?: ModalLayer }) {
    const t = useYunUI().useT('components.confirmModal');
    const confirmButtonRef = useRef<HTMLButtonElement>(null);
    const cancelButtonRef = useRef<HTMLButtonElement>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [isClosing, setIsClosing] = useState(false);
    const config = variantConfig[variant];

    useEffect(() => () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
    }, []);

    // A reopened modal starts over.
    useEffect(() => {
        if (isOpen) setIsClosing(false);
    }, [isOpen]);

    const latest = useRef({ isLoading, onClose });
    latest.current = { isLoading, onClose };

    const handleClose = useCallback(() => {
        // Nothing closes it while the action runs.
        if (timeoutRef.current || latest.current.isLoading) return;
        setIsClosing(true);
        timeoutRef.current = setTimeout(() => {
            timeoutRef.current = null;
            latest.current.onClose();
            setIsClosing(false);
        }, ANIMATION_DURATION);
    }, []);

    const Icon = config.Icon;

    return (
        <ModalShell
            isOpen={isOpen}
            onClose={onClose}
            onRequestClose={handleClose}
            title={title}
            subtitle={subtitle}
            idBase="confirm-modal"
            described
            layer={layer}
            size={size}
            className={className}
            zIndex={Z_INDEX.CONFIRM_DIALOG}
            showCloseButton={false}
            isClosing={isClosing}
            // A second Enter from whoever opened it must not destroy anything: only a harmless confirm takes the focus.
            initialFocusRef={variant === "info" || variant === "success" ? confirmButtonRef : cancelButtonRef}
            mark={<span aria-hidden="true" className={cn("flex h-7 shrink-0 items-center [&_svg]:size-4", config.tone)}>{icon || <Icon />}</span>}
            footer={
                <>
                    <Button type="button" ref={cancelButtonRef} onClick={handleClose} disabled={isLoading} variant="secondary">
                        {cancelText ?? t('cancel')}
                    </Button>
                    <Button type="button" ref={confirmButtonRef} onClick={onConfirm} loading={isLoading} variant={config.buttonVariant}>
                        {isLoading ? t('processing') : (confirmText ?? t('confirm'))}
                    </Button>
                </>
            }
        >
            {(layer?.description ?? ((body: ReactElement) => body))(
                <div id="confirm-modal-description" className="text-ui text-muted-foreground">
                    {message}
                </div>,
            )}
        </ModalShell>
    );
}

/**
 * Quick confirm dialog for delete actions
 */
export function DeleteConfirmModal({
    itemName,
    ...props
}: DeleteConfirmModalProps) {
    const t = useYunUI().useT('components.confirmModal');

    return (
        <ConfirmModal
            variant="danger"
            title={t('deleteQuestion')}
            confirmText={t('delete')}
            message={
                <>
                    {t('deleteMessage', { item: itemName })}
                </>
            }
            {...props}
        />
    );
}

/**
 * Quick confirm dialog for regenerate actions
 */
export function RegenerateConfirmModal({
    itemName,
    ...props
}: RegenerateConfirmModalProps) {
    const t = useYunUI().useT('components.confirmModal');

    return (
        <ConfirmModal
            variant="warning"
            icon={<RefreshCw />}
            title={t('regenerateQuestion')}
            subtitle={t('actionCannotBeUndone')}
            confirmText={t('regenerate')}
            message={
                <>
                    {t('regenerateMessage', { item: itemName })}
                </>
            }
            {...props}
        />
    );
}

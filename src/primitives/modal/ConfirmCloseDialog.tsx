/**
 * ConfirmCloseDialog - Unsaved Changes Confirmation
 *
 * A specialized dialog for confirming when a user wants to close
 * a modal with unsaved changes.
 *
 * Features:
 * - Higher z-index than regular modals (z-60)
 * - Escape key support
 * - Body scroll lock
 * - SSR compatible
 */

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "../button";
import { IconTile } from "../icon-tile";
import { Z_INDEX, ANIMATION_DURATION } from "./constants";
import { ModalShell } from "./Modal";
import type { ConfirmCloseDialogProps } from "./types";
import { useYunUI } from "../../adapters/context";

export function ConfirmCloseDialog({
    isOpen,
    onDiscard,
    onKeepEditing,
}: ConfirmCloseDialogProps) {
    const t = useYunUI().useT('components.confirmCloseDialog');
    const [isClosing, setIsClosing] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const discardButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
    }, []);

    // A reopened dialog starts over.
    useEffect(() => {
        if (isOpen) setIsClosing(false);
    }, [isOpen]);

    const onDiscardRef = useRef(onDiscard);
    onDiscardRef.current = onDiscard;

    const handleDiscard = useCallback(() => {
        if (timeoutRef.current) return;
        setIsClosing(true);
        timeoutRef.current = setTimeout(() => {
            timeoutRef.current = null;
            onDiscardRef.current();
            setIsClosing(false);
        }, ANIMATION_DURATION);
    }, []);

    return (
        <ModalShell
            isOpen={isOpen}
            onClose={onKeepEditing}
            // Escape keeps editing at once; a stray press on the backdrop decides nothing.
            onRequestClose={onKeepEditing}
            onBackdropClick={() => {}}
            title={t('title')}
            idBase="confirm-close"
            described
            size="sm"
            zIndex={Z_INDEX.CONFIRM_DIALOG}
            showCloseButton={false}
            isClosing={isClosing}
            initialFocusRef={discardButtonRef}
            mark={
                <IconTile size="sm" aria-hidden="true" className="bg-warning-soft text-warning">
                    <AlertTriangle />
                </IconTile>
            }
            footer={
                <>
                    <Button type="button" variant="secondary" onClick={onKeepEditing}>
                        {t('keepEditing')}
                    </Button>
                    <Button type="button" ref={discardButtonRef} variant="red" onClick={handleDiscard}>
                        {t('discardChanges')}
                    </Button>
                </>
            }
        >
            <p id="confirm-close-description" className="m-0 text-ui text-muted-foreground">
                {t('message')}
            </p>
        </ModalShell>
    );
}

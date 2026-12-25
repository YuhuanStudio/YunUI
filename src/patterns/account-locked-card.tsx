"use client";

import { type ReactNode, useEffect } from "react";
import { Button } from "../primitives/button";
import { useYunUI } from "../adapters/context";
import { IconTile } from "../primitives/icon-tile";
import { AuthShell } from "./auth-shell";

/**
 * Card for terminal "your account is locked" auth screens (banned / suspended).
 * Presentational only — the host owns the logout/redirect behind `onBack`.
 */
export interface AccountLockedCardProps {
  appName: string;
  logoSrc?: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
  appeal: string;
  backLabel: string;
  onBack: () => void;
  /**
   * Run once on mount. Yunxin uses this to drop the (now-useless) session via
   * api.logout() so background auth probes can't bounce the user back into a
   * loop on these terminal screens.
   */
  onMount?: () => void;
  loading?: boolean;
  children?: ReactNode;
}

export function AccountLockedCard({
  appName,
  logoSrc = "/favicon.ico",
  icon,
  title,
  subtitle,
  appeal,
  backLabel,
  onBack,
  onMount,
  loading = false,
  children,
}: AccountLockedCardProps) {
  const { Image } = useYunUI();
  useEffect(() => {
    onMount?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <AuthShell
      brand={
        <>
          <Image src={logoSrc} alt="" width={32} height={32} />
          <span className="text-sm font-semibold">{appName}</span>
        </>
      }
      icon={<IconTile size={40} aria-hidden="true" className="bg-error-soft text-error">{icon}</IconTile>}
      title={title}
      subtitle={subtitle}
      centered
    >
      {children}

      <p className="mb-6 text-center text-sm text-muted-foreground">{appeal}</p>

      <Button type="button" onClick={onBack} loading={loading} className="w-full">
        {backLabel}
      </Button>
    </AuthShell>
  );
}

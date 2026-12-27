"use client";

// The panel where there is no room beside the thread. Fetched when it is first needed. Not exported from the package.
import type { ReactNode } from "react";
import { Sheet } from "../primitives/sheet";

export interface ArtifactSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  closeLabel: string;
  /** At the foot, where a thumb is. */
  history: ReactNode;
  switcher: ReactNode;
  tools: ReactNode;
  children: ReactNode;
}

export function ArtifactSheet({ history, switcher, tools, children, ...sheet }: ArtifactSheetProps) {
  return (
    <Sheet
      {...sheet}
      className="h-[85dvh] sm:h-auto sm:w-[min(32rem,calc(100vw-1.5rem))] sm:max-w-none"
      footer={
        <div className="flex w-full min-w-0 flex-col gap-2">
          {history}
          <div className="flex items-center justify-between gap-2">
            <span>{switcher}</span>
            <span className="flex items-center">{tools}</span>
          </div>
        </div>
      }
    >
      {/* its words start under the sheet's title */}
      <div className="-mx-4 overflow-x-auto">{children}</div>
    </Sheet>
  );
}

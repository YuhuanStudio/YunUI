"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AgentTimeline } from "yunui/ai";

/** A run that waits for an answer: press one, and it goes on. */
export function AgentCell() {
  const t = useTranslations("landing.run");
  const [answer, setAnswer] = useState<"allow" | "deny">();
  return (
    <div className="w-full max-w-lg text-left">
      <AgentTimeline
        onApprove={() => setAnswer("allow")}
        onReject={() => setAnswer("deny")}
        blocks={[
          { kind: "tool", id: "read", verb: t("read"), summary: "src/date-range.ts", status: "done", duration: "0.2s" },
          { kind: "tool", id: "edit", verb: t("edit"), summary: "date-range.ts", status: "done", duration: "1.2s" },
          { kind: "tool", id: "test", verb: t("test"), summary: t("passed"), status: "done", duration: "3.4s" },
          ...(answer
            ? [{ kind: "tool" as const, id: "push", verb: answer === "allow" ? t("pushed") : t("kept"), summary: "fix/date-range", status: answer === "allow" ? "done" as const : "cancelled" as const }]
            : [{ kind: "approval" as const, id: "push", title: t("ask"), allowLabel: t("allow"), denyLabel: t("deny") }]),
        ]}
      />
    </div>
  );
}

import { useState } from "react";
import { toast } from "yunui";
import { MemoryGroup, MemoryItem, MemoryList, ModelUsageRow } from "yunui/ai";
import { formatTokenCount } from "yunui/chat";
import { QuotaRow } from "yunui/patterns";
import type { AgentWorkspaceCopy } from "../agent-workspace-copy";

export function MemoryView({ copy: c, forgotten, setForgotten }: { copy: AgentWorkspaceCopy; forgotten: number[]; setForgotten: (next: (all: number[]) => number[]) => void }) {
  const memories = c.memory.items.map(([group, value, meta], i) => ({ i, group, value, meta })).filter((m) => !forgotten.includes(m.i));
  return (
    <>
      <p className="text-sm text-muted-foreground">{c.memory.intro}</p>
      {memories.length === 0 ? <MemoryList empty={c.memory.empty} /> : (["prefs", "goals"] as const).map((group) => {
        const items = memories.filter((m) => m.group === group);
        return items.length > 0 && (
          <MemoryGroup key={group} label={c.memory[group]}>
            {items.map((m) => (
              <MemoryItem
                key={m.i}
                value={m.value}
                meta={m.meta}
                forgetLabel={`${c.memory.forget}: ${m.value}`}
                onForget={() => {
                  setForgotten((all) => [...all, m.i]);
                  toast.undo(c.memory.forgotten, () => setForgotten((all) => all.filter((i) => i !== m.i)), { label: c.memory.undo });
                }}
              />
            ))}
          </MemoryGroup>
        );
      })}
    </>
  );
}

const USAGE = [["balanced", 42, 128_400, 0.31, 62], ["deep", 6, 71_200, 0.44, 34], ["quick", 57, 8_900, 0.01, 4]] as const;

export function UsageView({ copy: c }: { copy: AgentWorkspaceCopy }) {
  const [paused, setPaused] = useState<string[]>([]);
  return (
    <>
      <p className="mb-3 text-sm text-muted-foreground">{c.usage.intro}</p>
      <div className="space-y-3">
        {USAGE.map(([id, calls, used, usd, share], i) => (
          <ModelUsageRow key={id} name={c.models[id]} detail={c.usage.details[i]} calls={calls} tokens={used} usd={usd} share={share} labels={{ calls: c.usage.calls, tokens: (n) => c.usage.tokens(formatTokenCount(n)) }} />
        ))}
      </div>
      <h3 className="mt-6 text-xs font-medium text-muted-foreground">{c.usage.limits}</h3>
      <div className="divide-y divide-border">
        {c.usage.people.map(([name, today]) => (
          <QuotaRow
            key={name}
            name={name}
            subtitle={today}
            limits={[{ id: "messages", ariaLabel: c.usage.limit(name), value: null, placeholder: "50", onCommit: () => {} }]}
            blocked={paused.includes(name)}
            blockText={c.usage.pause}
            blockLabel={c.usage.pauseName(name)}
            onBlockedChange={(on) => setPaused((all) => (on ? [...all, name] : all.filter((x) => x !== name)))}
          />
        ))}
      </div>
    </>
  );
}

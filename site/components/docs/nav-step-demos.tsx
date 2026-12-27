"use client";

// HoverCard, folding navigation and Steps across.
import { useState } from "react";
import { BarChart3, Boxes, Folder, KeyRound, LayoutDashboard, Settings, Users } from "lucide-react";
import { Button, HoverCard, HoverCardContent, HoverCardTrigger, NavItem, Steps } from "yunui";
import { Sidebar } from "yunui/patterns";
import { AgentAvatar } from "yunui/ai";

function Card({ name, line, facts }: { name: string; line: string; facts: [string, string][] }) {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
                <AgentAvatar seed={name} size={28} />
                <div className="min-w-0">
                    <p className="m-0 truncate text-sm font-semibold text-foreground">{name}</p>
                    <p className="m-0 truncate text-xs text-muted-foreground">{line}</p>
                </div>
            </div>
            <dl className="m-0 flex flex-col gap-1 text-xs">
                {facts.map(([term, value]) => (
                    <div key={term} className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">{term}</dt>
                        <dd className="m-0 tabular-nums text-foreground">{value}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

export function HoverCardDemo() {
    const who = (name: string, label: string, line: string, facts: [string, string][]) => (
        <HoverCard>
            <HoverCardTrigger asChild>
                <button type="button" className="rounded-md p-0 font-medium text-foreground focus-ring">{label}</button>
            </HoverCardTrigger>
            <HoverCardContent align="start" className="w-64">
                <Card name={name} line={line} facts={facts} />
            </HoverCardContent>
        </HoverCard>
    );
    return (
        <p className="m-0 max-w-sm text-left text-sm leading-7 text-soft">
            The release notes were drafted by {who("Researcher", "Researcher", "Reads sources", [["Tasks this week", "18"], ["Average time", "2 min"]])}, checked by {who("Reviewer", "Reviewer", "Reads changes", [["Changes read", "41"], ["Sent back", "3"]])} and approved by you.
        </p>
    );
}

export function SidebarNestedDemo() {
    const [path, setPath] = useState("#members");
    const [collapsed, setCollapsed] = useState(false);
    return (
        <div className="relative w-full overflow-hidden rounded-2xl border border-border bg-background text-left" style={{ height: 420, transform: "translateZ(0)" }}>
            <Sidebar
                appName="YunUI"
                homeHref="#"
                layout="inline"
                collapseMode="rail"
                collapsed={collapsed}
                onToggleCollapse={() => setCollapsed((c) => !c)}
                currentPath={path}
                onNavigate={setPath}
                foldStorageKey="yunui-docs-sidebar-open"
                sections={[{ items: [
                    { label: "Overview", href: "#overview", icon: LayoutDashboard },
                    { label: "Workspace", href: "#workspace", icon: Users, items: [
                        { label: "Members", href: "#members" },
                        { label: "Roles", href: "#roles" },
                        { label: "Invitations", href: "#invitations" },
                    ] },
                    { label: "Models", href: "#models", icon: Boxes, items: [
                        { label: "Catalogue", href: "#catalogue" },
                        { label: "Routing", href: "#routing" },
                    ] },
                    { label: "API keys", href: "#keys", icon: KeyRound },
                    { label: "Usage", href: "#usage", icon: BarChart3 },
                ] }]}
                footerItems={[{ label: "Settings", href: "#settings", icon: Settings }]}
            />
        </div>
    );
}

export function NavItemFoldDemo() {
    const [at, setAt] = useState("Drafts");
    const leaf = (label: string) => ({ label, active: at === label, onClick: () => setAt(label) });
    return (
        <div className="w-56 text-left">
            <NavItem label="Documents" icon={<Folder size={14} aria-hidden />} defaultOpen items={[leaf("Drafts"), leaf("Published"), leaf("Archive")]} />
            <NavItem label="Pictures" icon={<Folder size={14} aria-hidden />} items={[leaf("Covers"), leaf("Screenshots")]} />
        </div>
    );
}

const WIZARD = [
    { title: "Account", description: "Name and email" },
    { title: "Payment", description: "Card or invoice" },
    { title: "Team", description: "Optional", optional: true },
    { title: "Review", description: "Check and send" },
];

export function StepsAcrossDemo() {
    const [current, setCurrent] = useState(1);
    const [failed, setFailed] = useState(false);
    return (
        <div className="flex w-full max-w-xl flex-col gap-4 text-left">
            <Steps
                orientation="horizontal"
                current={current}
                onStepChange={setCurrent}
                steps={WIZARD.map((step, i) => (i === 1 && failed ? { ...step, error: "Card declined" } : step))}
            />
            <div className="flex justify-between gap-2">
                <Button size="sm" variant="ghost" disabled={current === 0} onClick={() => setCurrent(current - 1)}>Back</Button>
                <span className="flex gap-2">
                    <Button size="sm" variant="ghost" onClick={() => setFailed((f) => !f)}>{failed ? "Clear the error" : "Fail payment"}</Button>
                    <Button size="sm" disabled={current >= WIZARD.length} onClick={() => setCurrent(current + 1)}>Next</Button>
                </span>
            </div>
        </div>
    );
}

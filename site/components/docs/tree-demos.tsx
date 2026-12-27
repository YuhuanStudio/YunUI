"use client";

// Tree, SplitPanes and ContextMenu.
import { useState } from "react";
import { File, FileCode2, FileText, Folder, Pencil, Copy, Trash2 } from "lucide-react";
import {
    ContextMenu, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuShortcut, Tree, moveTreeNodes, type TreeNode,
} from "yunui";
import { DataTable, Inspector, InspectorSection, SplitPane, SplitPanes } from "yunui/patterns";
import { NumberInput } from "yunui";

const file = (id: string, label: string, meta?: string): TreeNode => ({
    id, label, meta, icon: /\.tsx?$/.test(label) ? <FileCode2 /> : /\.md$/.test(label) ? <FileText /> : <File />,
});
const folder = (id: string, label: string, children: TreeNode[]): TreeNode => ({ id, label, children, icon: <Folder /> });

const FILES: TreeNode[] = [
    folder("src", "src", [
        folder("components", "components", [file("button", "button.tsx", "4 KB"), file("card", "card.tsx", "2 KB"), file("dialog", "dialog.tsx", "6 KB")]),
        folder("lib", "lib", [file("cn", "cn.ts"), file("theme", "theme.ts")]),
        file("index", "index.ts"),
    ]),
    { id: "public", label: "public", hasChildren: true, icon: <Folder /> },
    folder("drafts", "drafts", []),
    file("readme", "README.md", "3 KB"),
    file("long", "a-very-long-file-name-without-any-space-that-has-to-be-cut.config.json"),
];

function fill(nodes: TreeNode[], id: string, children: TreeNode[]): TreeNode[] {
    return nodes.map((node) => (node.id === id ? { ...node, children } : node.children ? { ...node, children: fill(node.children, id, children) } : node));
}
const rename = (nodes: TreeNode[], id: string, label: string): TreeNode[] =>
    nodes.map((node) => (node.id === id ? { ...node, label } : node.children ? { ...node, children: rename(node.children, id, label) } : node));
const without = (nodes: TreeNode[], ids: string[]): TreeNode[] =>
    nodes.filter((node) => !ids.includes(node.id)).map((node) => (node.children ? { ...node, children: without(node.children, ids) } : node));

export function TreeDemo() {
    const [nodes, setNodes] = useState(FILES);
    const [renaming, setRenaming] = useState<string | null>(null);
    return (
        <div className="w-full max-w-xs">
            <Tree
                aria-label="Project files"
                nodes={nodes}
                selectionMode="multiple"
                defaultExpanded={["src", "components"]}
                defaultSelected={["button", "card"]}
                maxHeight={360}
                renaming={renaming}
                onRenamingChange={setRenaming}
                onRename={(id, name) => setNodes((now) => rename(now, id, name))}
                onMove={(move) => setNodes((now) => moveTreeNodes(now, move))}
                // the demo stands in for a request: the host answers when its data is there
                onLoadChildren={(node) => new Promise<void>((done) => setTimeout(() => { setNodes((now) => fill(now, node.id, [file("icon", "icon.svg"), file("robots", "robots.txt")])); done(); }, 900))}
                menu={(node, ids) => (
                    <>
                        <DropdownMenuItem disabled={ids.length > 1} onSelect={() => setRenaming(node.id)}>
                            <Pencil size={14} /> Rename<DropdownMenuShortcut>F2</DropdownMenuShortcut>
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => navigator.clipboard?.writeText(node.label)}>
                            <Copy size={14} /> Copy name
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => setNodes((now) => without(now, ids))}>
                            <Trash2 size={14} /> {ids.length > 1 ? `Delete ${ids.length} items` : "Delete"}
                        </DropdownMenuItem>
                    </>
                )}
            />
        </div>
    );
}

const MANY: TreeNode[] = Array.from({ length: 50 }, (_, f) => ({
    id: `f${f}`,
    label: `Category ${f + 1}`,
    children: Array.from({ length: 100 }, (_, n) => ({ id: `f${f}-${n}`, label: `Item ${f + 1}.${n + 1}` })),
}));

export function TreeLargeDemo() {
    const [open, setOpen] = useState(() => MANY.map((node) => node.id));
    return (
        <div className="w-full max-w-xs">
            <Tree aria-label="Five thousand items" nodes={MANY} expanded={open} onExpandedChange={setOpen} maxHeight={260} />
        </div>
    );
}

export function SplitPanesDemo() {
    const [sizes, setSizes] = useState<Record<string, number>>({});
    const [picked, setPicked] = useState(["button"]);
    return (
        <div className="h-80 w-full overflow-hidden rounded-2xl border border-border bg-card p-2 text-left">
            <SplitPanes sizes={sizes} onSizesChange={setSizes}>
                <SplitPane id="files" label="Files" defaultSize={220} min={140} collapsible>
                    <Tree className="pt-1" aria-label="Files" nodes={FILES.slice(0, 1)} defaultExpanded={["src", "components"]} selected={picked} onSelectedChange={setPicked} />
                </SplitPane>
                <SplitPane id="text" label="Preview" min={160}>
                    <div className="px-3 py-2 text-ui leading-6 text-soft">
                        <p className="m-0 font-semibold text-foreground">{picked[0]}.tsx</p>
                        <p className="m-0 mt-2">Drag the line between two areas, or focus it and use the arrow keys. A double press puts it back; Enter shuts a side area.</p>
                    </div>
                </SplitPane>
                <SplitPane id="properties" label="Properties" defaultSize={200} min={180} collapsible>
                    <Inspector title="Properties" className="border-0 bg-transparent">
                        <InspectorSection title="Size" columns={1}>
                            <NumberInput aria-label="Width" defaultValue={240} />
                            <NumberInput aria-label="Height" defaultValue={36} />
                        </InspectorSection>
                    </Inspector>
                </SplitPane>
            </SplitPanes>
        </div>
    );
}

export function SplitPanesVerticalDemo() {
    return (
        <div className="h-64 w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card p-2 text-left text-ui text-soft">
            <SplitPanes orientation="vertical">
                <SplitPane id="editor" label="Editor"><div className="p-3">Editor</div></SplitPane>
                <SplitPane id="log" label="Log" defaultSize={88} min={56} collapsible><div className="p-3 font-mono text-xs">build finished in 1.2 s</div></SplitPane>
            </SplitPanes>
        </div>
    );
}

export function ContextMenuDemo() {
    const [said, setSaid] = useState("Press here with the other button, hold a finger on it, or focus it and press Shift+F10.");
    const items = (name: string) => (
        <>
            <DropdownMenuItem onSelect={() => setSaid(`Renamed ${name}`)}><Pencil size={14} /> Rename</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setSaid(`Copied ${name}`)}><Copy size={14} /> Copy</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setSaid(`Deleted ${name}`)}><Trash2 size={14} /> Delete</DropdownMenuItem>
        </>
    );
    return (
        <div className="w-full max-w-xs text-left">
            <ContextMenu menu={(target) => { const name = target.closest<HTMLElement>("[data-name]")?.dataset.name; return name ? items(name) : null; }}>
                <ul className="m-0 flex list-none flex-col rounded-2xl border border-border bg-card p-1">
                    {["Quarterly report", "Meeting notes", "Release plan", "Onboarding"].map((name) => (
                        <li key={name} data-name={name} className="m-0 p-0">
                            <button type="button" className="nav-item w-full text-left">
                                <span aria-hidden className="nav-state-indicator" />
                                <FileText size={14} aria-hidden /> <span className="min-w-0 truncate">{name}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </ContextMenu>
            <p aria-live="polite" className="m-0 mt-2 text-xs text-muted-foreground">{said}</p>
        </div>
    );
}

type Key = { id: string; name: string; calls: number };
const KEYS: Key[] = [{ id: "1", name: "Production", calls: 18240 }, { id: "2", name: "Staging", calls: 912 }, { id: "3", name: "Laptop", calls: 41 }];

export function ContextMenuTableDemo() {
    const [said, setSaid] = useState("");
    return (
        <div className="w-full">
            <DataTable<Key>
                label="Keys"
                rows={KEYS}
                rowId={(row) => row.id}
                rowLabel={(row) => row.name}
                columnMenu={false}
                columns={[{ id: "name", header: "Name", cell: (row) => row.name }, { id: "calls", header: "Calls", align: "right", cell: (row) => row.calls.toLocaleString("en-US") }]}
                rowMenu={(row) => (
                    <>
                        <DropdownMenuItem onSelect={() => setSaid(`Copied ${row.name}`)}><Copy size={14} /> Copy</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setSaid(`Revoked ${row.name}`)}><Trash2 size={14} /> Revoke</DropdownMenuItem>
                    </>
                )}
            />
            <p aria-live="polite" className="m-0 mt-2 min-h-4 text-xs text-muted-foreground">{said}</p>
        </div>
    );
}

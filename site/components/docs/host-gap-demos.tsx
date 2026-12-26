"use client";

// Menus with a search row, rails, gallery selecting and dates, lazy lightbox pictures, row actions.
import { useState } from "react";
import { Folder, Home, Key, Mail, Plus, Share2, Sparkles } from "lucide-react";
import {
    Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSearch, DropdownMenuSub, DropdownMenuSubContent,
    DropdownMenuSubTrigger, DropdownMenuTrigger, IconButton, ListItem, NavItem, toast,
} from "yunui";
import { ConnectedAccountRow, MediaGallery, PageHeader, SessionItem, Sidebar, type MediaResult } from "yunui/patterns";
import { ImageLightbox } from "yunui/content";

const FOLDERS = ["Archive", "Contracts", "Drafts", "Invoices", "Research", "Templates"];

function FolderList() {
    const [query, setQuery] = useState("");
    const found = FOLDERS.filter((folder) => folder.toLowerCase().includes(query.trim().toLowerCase()));
    return (
        <>
            <DropdownMenuSearch value={query} onValueChange={setQuery} />
            {found.map((folder) => <DropdownMenuItem key={folder}>{folder}</DropdownMenuItem>)}
            {!found.length && <p className="m-0 px-3 py-2 text-xs text-muted-foreground">No folder of that name</p>}
        </>
    );
}

export function SearchableMenuDemo() {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="secondary">Document</Button></DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
                <DropdownMenuItem>Rename</DropdownMenuItem>
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger><Folder size={14} />Move to folder</DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-52"><FolderList /></DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuItem>Duplicate</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function ListSelectedDemo() {
    const [chosen, setChosen] = useState("Harbour survey");
    return (
        <ul className="m-0 w-full max-w-xs list-none p-0 text-left">
            {["Harbour survey", "Tide tables", "Dredging plan"].map((name) => (
                <li key={name}><ListItem selected={chosen === name} onClick={() => setChosen(name)}>{name}</ListItem></li>
            ))}
        </ul>
    );
}

export function ToastPressDemo() {
    return (
        <Button variant="secondary" onClick={() => toast.success("Report is ready", "Press to open it", { onPress: () => toast.info("Opened"), action: { label: "Undo", onClick: () => {} } })}>
            Show a pressable toast
        </Button>
    );
}

export function NavActionsDemo() {
    return (
        <div className="w-full max-w-64 text-left">
            <NavItem label="Projects" icon={<Folder size={14} />} active action={<><IconButton size="sm" label="Add project" icon={<Plus />} /><IconButton size="sm" label="Share" icon={<Share2 />} /></>} />
        </div>
    );
}

export function SidebarRailDemo() {
    const [collapsed, setCollapsed] = useState(true);
    const [path, setPath] = useState("/keys");
    return (
        <div className="h-96 w-full overflow-hidden rounded-2xl border border-border text-left">
            <Sidebar
                layout="inline"
                appName="Harbour"
                logoSrc="/favicon.ico"
                homeHref="#"
                collapsed={collapsed}
                collapseMode="rail"
                onToggleCollapse={() => setCollapsed((value) => !value)}
                closeLabel="Collapse"
                currentPath={path}
                onNavigate={setPath}
                sections={[
                    { items: [{ label: "Home", href: "/home", icon: Home }] },
                    { title: "Workspace", action: <IconButton size="sm" label="New project" icon={<Plus />} />, items: [{ label: "Projects", href: "/projects", icon: Folder }, { label: "API keys", href: "/keys", icon: Key }] },
                ]}
            />
        </div>
    );
}

export function SessionActionsDemo() {
    return (
        <div className="w-full max-w-md text-left">
            <SessionItem icon={<Home />} name="MacBook Pro" detail="Chrome on macOS" time="2 minutes ago" minHeight={72} onRevoke={() => {}} actions={<Button size="xs" variant="ghost">Rename</Button>} />
        </div>
    );
}

export function ConnectActionDemo() {
    return (
        <div className="w-full max-w-md text-left">
            <ConnectedAccountRow icon={<Mail />} name="Email" detail="Not connected" action={<Button size="sm" variant="secondary">Connect</Button>} />
        </div>
    );
}

export function PageMarkDemo() {
    return <PageHeader className="w-full text-left" mark={<Sparkles />} title="Usage" description="What this workspace spent in the last thirty days." actions={<Button variant="secondary">Export</Button>} />;
}

const picture = (hue: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="hsl(${hue} 30% 55%)"/><circle cx="420" cy="160" r="90" fill="hsl(${hue} 40% 80%)"/><path d="M0 600L220 300L380 480L460 400L600 600Z" fill="hsl(${hue} 30% 30%)"/></svg>`)}`;

export function GallerySelectDemo() {
    const [items, setItems] = useState<MediaResult[]>(() => [200, 20, 120, 280].map((hue, i) => ({
        id: String(hue), url: picture(hue), prompt: ["Harbour at first light", "Red cliffs", "Forest path", "Night market"][i],
        date: new Date(Date.now() - (i < 2 ? 0 : 1) * 864e5), favorite: i === 0,
    })));
    return (
        <MediaGallery
            className="w-full text-left"
            items={items}
            groupByDate
            defaultSelectedIds={[]}
            onToggleFavorite={(item) => setItems((all) => all.map((one) => (one.id === item.id ? { ...one, favorite: !one.favorite } : one)))}
            onDelete={(item) => setItems((all) => all.filter((one) => one.id !== item.id))}
            selectionActions={(ids) => <Button size="xs" variant="ghost" onClick={() => setItems((all) => all.filter((one) => !ids.includes(one.id)))}>Delete</Button>}
        />
    );
}

export function LightboxLoadDemo() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button variant="secondary" onClick={() => setOpen(true)}>Open pictures that load late</Button>
            <ImageLightbox
                isOpen={open}
                onClose={() => setOpen(false)}
                items={[200, 20, 120, 280, 330].map((hue) => ({ src: "", alt: `Picture ${hue}` }))}
                loadSrc={(_, index) => new Promise((done) => setTimeout(() => done(picture([200, 20, 120, 280, 330][index]!)), 600))}
                download={false}
            />
        </>
    );
}

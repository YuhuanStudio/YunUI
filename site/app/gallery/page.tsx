"use client";

// Internal audit gallery: every primitive in each state, one [data-g] section per
// component so Playwright can screenshot them individually. Not linked from the site.
import { useState, type ReactNode } from "react";
import {
  Button, IconButton, Input, Textarea, SearchInput, NumberInput, Checkbox, Switch, Slider,
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
  SegmentedSelect, Combobox, CustomSelect, Badge, Alert, Tag, Progress, Skeleton, Spinner,
  Tabs, TabsList, TabsTrigger, TabsContent, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter,
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuCheckboxItem,
  Popover, PopoverTrigger, PopoverContent, Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
  Sheet, Modal, toast, Accordion, AccordionItem, AccordionTrigger, AccordionContent, RadioGroup, RadioGroupItem, EmptyState, Pagination,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Kbd, Avatar, AvatarFallback, Steps, Label,
} from "yunui";
import { Settings, Plus } from "lucide-react";

function G({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section data-g={id} className="p-4 rounded-xl bg-background" style={{ breakInside: "avoid" }}>
      <div className="text-xs text-muted-foreground mb-2">{title}</div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </section>
  );
}

export default function Gallery() {
  const [sheet, setSheet] = useState(false);
  const [sheetLong, setSheetLong] = useState(false);
  const [modal, setModal] = useState(false);
  const [seg, setSeg] = useState("a");
  const [sw, setSw] = useState(true);
  const [page, setPage] = useState(2);
  const opts = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }, { value: "c", label: "Gamma" }];
  return (
    <TooltipProvider>
      <div className="p-6 grid gap-4 max-w-5xl mx-auto" data-gallery>
        <G id="button" title="Button variants">
          {(["primary", "secondary", "ghost", "outline", "accent", "brand", "amber", "destructive"] as const).map((v) => (
            <Button key={v} variant={v}>{v}</Button>
          ))}
        </G>
        <G id="button-states" title="Button sm / lg / loading / disabled / icon">
          <Button size="sm">Small</Button><Button size="lg">Large</Button>
          <Button loading>Loading</Button><Button disabled>Disabled</Button>
          <Button variant="secondary" disabled>Disabled</Button>
          <IconButton icon={<Settings size={16} />} label="Settings" />
          <Button id="btn-hover" variant="secondary">Hover me</Button>
          <Button id="btn-press" variant="primary">Press me</Button>
          <Button id="btn-focus" variant="outline">Focus me</Button>
        </G>
        <G id="input" title="Input / Textarea / Search / Number (idle, error, disabled)">
          <Input placeholder="Idle" className="w-48" /><Input defaultValue="Filled" className="w-48" />
          <Input id="in-focus" placeholder="Focus" className="w-48" />
          <Input error="Required" placeholder="Error" className="w-48" /><Input disabled placeholder="Disabled" className="w-48" />
          <SearchInput placeholder="Search" className="w-48" /><NumberInput defaultValue={3} />
          <Textarea placeholder="Textarea" className="w-64" />
        </G>
        <G id="toggles" title="Checkbox / Switch / Radio / Slider">
          <Checkbox /><Checkbox defaultChecked /><Checkbox disabled /><Checkbox defaultChecked disabled />
          <Switch checked={sw} onCheckedChange={setSw} /><Switch checked={false} onCheckedChange={() => {}} /><Switch disabled checked onCheckedChange={() => {}} />
          <RadioGroup defaultValue="x" className="flex gap-3"><RadioGroupItem value="x" /><RadioGroupItem value="y" /></RadioGroup>
          <Slider defaultValue={[40]} max={100} className="w-48" />
        </G>
        <G id="select" title="Select / CustomSelect / Combobox / Segmented">
          <Select defaultValue="a"><SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="a">Alpha</SelectItem><SelectItem value="b">Beta</SelectItem></SelectContent></Select>
          <CustomSelect value="a" onChange={() => {}} options={opts} />
          <Combobox value="a" onChange={() => {}} options={opts} />
          <SegmentedSelect value={seg} onChange={setSeg} options={opts} />
        </G>
        <G id="badge" title="Badge / Tag / Progress / Spinner / Skeleton">
          {(["default", "success", "warning", "error", "info", "secondary", "outline"] as const).map((v) => <Badge key={v} variant={v}>{v}</Badge>)}
          <Tag>Tag</Tag><Progress value={60} className="w-40" /><Spinner /><Skeleton className="h-4 w-24" />
        </G>
        <G id="alert" title="Alert">
          {(["info", "success", "warning", "error"] as const).map((v) => <Alert key={v} variant={v} title={v}>Message body text.</Alert>)}
        </G>
        <G id="tabs" title="Tabs">
          <Tabs defaultValue="a"><TabsList><TabsTrigger value="a">Overview</TabsTrigger><TabsTrigger value="b">Usage</TabsTrigger><TabsTrigger value="c" disabled>Off</TabsTrigger></TabsList>
            <TabsContent value="a">Panel A</TabsContent></Tabs>
        </G>
        <G id="card" title="Card">
          <Card className="w-72"><CardHeader><CardTitle>Title</CardTitle><CardDescription>Description line</CardDescription></CardHeader>
            <CardContent>Content</CardContent><CardFooter><Button size="sm">Action</Button></CardFooter></Card>
        </G>
        <G id="table" title="Table">
          <Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Value</TableHead></TableRow></TableHeader>
            <TableBody><TableRow><TableCell>Alpha</TableCell><TableCell>1</TableCell></TableRow><TableRow><TableCell>Beta</TableCell><TableCell>2</TableCell></TableRow></TableBody></Table>
        </G>
        <G id="overlays" title="Overlay triggers">
          <Dialog><DialogTrigger asChild><Button id="open-dialog" variant="secondary">Dialog</Button></DialogTrigger>
            <DialogContent><DialogHeader><DialogTitle>Delete key?</DialogTitle><DialogDescription>This cannot be undone.</DialogDescription></DialogHeader>
              <DialogFooter><Button variant="ghost">Cancel</Button><Button variant="destructive">Delete</Button></DialogFooter></DialogContent></Dialog>
          <DropdownMenu><DropdownMenuTrigger asChild><Button id="open-menu" variant="secondary">Menu</Button></DropdownMenuTrigger>
            <DropdownMenuContent><DropdownMenuLabel>Actions</DropdownMenuLabel><DropdownMenuItem>Rename</DropdownMenuItem><DropdownMenuCheckboxItem checked>Pinned</DropdownMenuCheckboxItem><DropdownMenuSeparator /><DropdownMenuItem>Delete</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
          <Popover><PopoverTrigger asChild><Button id="open-popover" variant="secondary">Popover</Button></PopoverTrigger>
            <PopoverContent>Popover content with <b>text</b>.</PopoverContent></Popover>
          <Tooltip><TooltipTrigger asChild><Button id="open-tooltip" variant="secondary">Tooltip</Button></TooltipTrigger><TooltipContent>Explains the control</TooltipContent></Tooltip>
          <Button id="open-sheet" variant="secondary" onClick={() => setSheet(true)}>Sheet</Button>
          <Button id="open-sheet-long" variant="secondary" onClick={() => setSheetLong(true)}>Sheet long</Button>
          <Button id="open-modal" variant="secondary" onClick={() => setModal(true)}>Modal</Button>
          <Button id="open-toast" variant="secondary" onClick={() => { toast.success("Saved", "Settings written"); toast.error("Failed", "Network down", { action: { label: "Retry", onClick() {} } }); }}>Toast</Button>
        </G>
        <G id="misc" title="Accordion / Pagination / Breadcrumb / Empty / Kbd / Avatar / Steps">
          <Accordion type="single" collapsible defaultValue="i" className="w-72"><AccordionItem value="i"><AccordionTrigger>Item</AccordionTrigger><AccordionContent>Body</AccordionContent></AccordionItem></Accordion>
          <Pagination page={page} totalPages={8} onPageChange={setPage} />
          <Kbd>⌘K</Kbd><Avatar><AvatarFallback>YH</AvatarFallback></Avatar>
          <EmptyState title="Nothing yet" description="Create the first item" />
        </G>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Engine status" description="Qwen3.8-27B · local" footer={<><Button size="sm" variant="ghost">Cancel</Button><Button size="sm">Restart</Button></>}>
        <p className="text-sm text-muted-foreground">Running Qwen3.8-27B on this Mac.</p>
      </Sheet>
      <Sheet open={sheetLong} onClose={() => setSheetLong(false)} title="Long content">
        {Array.from({ length: 40 }, (_, i) => <p key={i} className="text-sm py-1">Row {i + 1}</p>)}
      </Sheet>
      <Modal isOpen={modal} onClose={() => setModal(false)} title="Modal title" subtitle="Subtitle" footer={<Button size="sm" onClick={() => setModal(false)}>Done</Button>}>Modal body</Modal>
    </TooltipProvider>
  );
}

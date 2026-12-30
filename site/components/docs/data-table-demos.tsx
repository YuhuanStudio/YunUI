"use client";

/** Operable examples of DataTable. The rows, the work on a column and the paging are all the demo's own, as a host's. */
import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { Badge, Button, DropdownMenuItem, DropdownMenuSeparator, Pagination, Segmented } from "yunui";
import { ActionBar, DataTable, TagList, type DataTableColumn, type DataTableFilter } from "yunui/patterns";

interface Account {
  id: string;
  name: string;
  city: string;
  tags: string[];
  seats: number;
  status: "active" | "trial" | "overdue";
  seen: string;
}

const NAMES = ["Northwind Labs", "Kestrel Freight", "Juniper Health", "Halcyon Studio", "Meridian Bank", "Cobalt Robotics", "Orchard Foods", "Lumen Press", "Saltmarsh Energy", "Tessera Games", "Quarry Logistics", "Fjord Analytics"];
const CITIES = ["Oslo", "Taipei", "Lisbon", "Montréal", "Nairobi", "Kyoto"];
const TAGS = ["Enterprise", "Self-serve", "Education", "Priority support", "Annual", "Pilot", "Public sector"];
const STATUS = ["active", "active", "trial", "overdue"] as const;

const ACCOUNTS: Account[] = NAMES.map((name, i) => ({
  id: `acct-${i + 1}`,
  name,
  city: CITIES[i % CITIES.length],
  tags: TAGS.filter((_, t) => (i + t * 3) % 4 === 0 || (t === i % TAGS.length)),
  seats: ((i * 37) % 190) + 6,
  status: STATUS[i % STATUS.length],
  seen: `2026-${String(12 - (i % 9)).padStart(2, "0")}-${String(((i * 7) % 27) + 1).padStart(2, "0")}`,
}));

const STATUS_WORDS = { active: ["success", "Active"], trial: ["info", "Trial"], overdue: ["warning", "Overdue"] } as const;

// written out: engines disagree on "Sep" and "Sept", and the server's word must be the browser's
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = (date: string) => `${Number(date.slice(8, 10))} ${MONTHS[Number(date.slice(5, 7)) - 1]}`;

const columns: DataTableColumn<Account>[] = [
  {
    id: "name", header: "Account", width: 190, minWidth: 140, sortable: true, hideable: false,
    cell: (row) => <span className="font-medium text-foreground" title={row.name}>{row.name}</span>,
  },
  { id: "tags", header: "Tags", width: 220, card: "line", cell: (row) => <TagList tags={row.tags} /> },
  {
    id: "status", header: "Status", width: 120, sortable: true, card: "aside",
    cell: (row) => <Badge variant={STATUS_WORDS[row.status][0]}>{STATUS_WORDS[row.status][1]}</Badge>,
  },
  { id: "seats", header: "Seats", width: 100, align: "right", sortable: true, card: "meta", cell: (row) => row.seats, cardCell: (row) => `${row.seats} seats` },
  { id: "seen", header: "Last seen", width: 130, sortable: true, card: "meta", cell: (row) => <span className="tabular-nums text-soft">{row.seen}</span>, cardCell: (row) => `seen ${day(row.seen)}` },
  { id: "city", header: "City", width: 130, sortable: true, card: "meta", cell: (row) => row.city },
];

const filters: DataTableFilter<Account>[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active", tone: "success", match: (row) => row.status === "active" },
  { id: "trial", label: "Trial", tone: "info", match: (row) => row.status === "trial" },
  { id: "overdue", label: "Overdue", tone: "warning", match: (row) => row.status === "overdue" },
  { id: "churned", label: "Churned", tone: "neutral", match: () => false },
];

const column = "flex w-full min-w-0 flex-col gap-3 text-left";
const said = "m-0 text-xs text-muted-foreground";
const PAGE = 6;

export function DataTableDemo() {
  const [rows, setRows] = useState(ACCOUNTS);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<string>();
  const [said_, say] = useState("Choose rows, press a heading, drag the edge of a column.");
  const match = filters.find((f) => f.id === filter)?.match;
  const kept = match ? rows.filter(match) : rows;
  const pages = Math.max(1, Math.ceil(kept.length / PAGE));
  const at = Math.min(page, pages);
  return (
    <div className={column}>
      <DataTable
        label="Accounts"
        responsive
        columns={columns}
        rows={kept.slice((at - 1) * PAGE, at * PAGE)}
        rowLabel={(row) => row.name}
        selectable
        filters={filters.map((f) => ({ ...f, match: undefined, count: f.match ? rows.filter(f.match).length : rows.length }))}
        filter={filter}
        onFilterChange={(id) => { setFilter(id); setPage(1); }}
        filtered={filter !== "all"}
        bulkActions={[
          { id: "export", label: "Export", onSelect: (ids) => say(`Exported ${ids.length}.`) },
          { id: "owner", label: "Assign owner", onSelect: (ids) => say(`Assigned ${ids.length}.`) },
          { id: "remove", label: "Remove", destructive: true, onSelect: (ids, clear) => { setRows(rows.filter((r) => !ids.includes(r.id))); clear(); say(`Removed ${ids.length}.`); } },
        ]}
        activeRow={open}
        onRowClick={(row) => { setOpen(row.id); say(`Opened ${row.name}.`); }}
        rowMenu={(row) => (
          <>
            <DropdownMenuItem onSelect={() => say(`Opened ${row.name}.`)}>Open</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => say(`Copied ${row.id}.`)}>Copy id</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => { setRows(rows.filter((r) => r.id !== row.id)); say(`Removed ${row.name}.`); }}>Remove</DropdownMenuItem>
          </>
        )}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs tabular-nums text-muted-foreground">{kept.length} accounts</span>
            <Pagination page={at} totalPages={pages} onPageChange={setPage} />
          </div>
        }
      />
      <p role="status" className={said}>{said_}</p>
    </div>
  );
}

const GUESSES = ["Freight forwarding", "Clinical software", "Design services", "Retail banking", "Warehouse automation", "Wholesale grocery"];

export function DataTableWorkingDemo() {
  const [done, setDone] = useState(0);
  const [retried, setRetried] = useState(false);
  const rows = ACCOUNTS.slice(0, 6);
  const sector: DataTableColumn<Account> = {
    id: "sector", header: "Sector", icon: <Sparkles />, width: 200, pending: true,
    cell: (row) => GUESSES[rows.indexOf(row)],
    state: (row) => {
      const i = rows.indexOf(row);
      if (i >= done) return "pending";
      return i === 2 && !retried ? { error: "No website" } : "ready";
    },
  };
  return (
    <div className={column}>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="secondary" disabled={done >= rows.length} onClick={() => setDone(done + 1)}>Finish one row</Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => { setDone(0); setRetried(false); }}>Start again</Button>
      </div>
      <DataTable
        label="Sectors"
        columns={[columns[0], sector, columns[3], columns[5]]}
        rows={rows}
        columnMenu={false}
        onRetryCell={() => setRetried(true)}
      />
    </div>
  );
}

export function DataTableStatesDemo() {
  const [state, setState] = useState("loading");
  return (
    <div className={column}>
      <Segmented
        aria-label="State"
        value={state}
        onChange={setState}
        options={[{ value: "loading", label: "Loading" }, { value: "empty", label: "Empty" }, { value: "noResults", label: "No results" }, { value: "error", label: "Failed" }]}
      />
      <DataTable
        label="Accounts by state"
        columns={[columns[0], columns[2], columns[3]]}
        rows={[]}
        columnMenu={false}
        loading={state === "loading"}
        loadingRows={4}
        filtered={state === "noResults"}
        error={state === "error"}
        onRetry={() => setState("loading")}
      />
    </div>
  );
}

export function DataTableLargeDemo() {
  const rows = useMemo(() => Array.from({ length: 1000 }, (_, i) => ({ ...ACCOUNTS[i % ACCOUNTS.length], id: `row-${i}`, name: `${NAMES[i % NAMES.length]} ${i + 1}`, seats: (i * 13) % 997 })), []);
  return (
    <div className={column}>
      <DataTable label="A thousand accounts" columns={columns} rows={rows} rowLabel={(row) => row.name} selectable maxHeight={320} />
    </div>
  );
}

export function DataTableEditDemo() {
  const [rows, setRows] = useState(() => [...ACCOUNTS.slice(0, 6)].sort((a, b) => a.status.localeCompare(b.status)));
  const seats: DataTableColumn<Account> = {
    ...columns[3],
    edit: {
      value: (row) => String(row.seats),
      type: "number",
      validate: (next) => (Number(next) >= 1 ? null : "At least one seat"),
      onCommit: (row, next) => setRows((now) => now.map((r) => (r.id === row.id ? { ...r, seats: Number(next) } : r))),
    },
  };
  return (
    <div className={column}>
      <DataTable
        label="Seats by status"
        columns={[columns[0], seats, columns[5]]}
        rows={rows}
        rowLabel={(row) => row.name}
        columnMenu={false}
        rowHeight={{ base: 48, md: 40 }}
        divider={(row, previous) => (row.status === previous?.status ? null : STATUS_WORDS[row.status][1])}
      />
    </div>
  );
}

export function DataTableSharedBarDemo() {
  const [chosen, setChosen] = useState<string[]>([]);
  const groups = [ACCOUNTS.slice(0, 3), ACCOUNTS.slice(3, 6)];
  const shared: DataTableColumn<Account>[] = [
    { id: "name", header: "Account", cell: (row) => row.name },
    { id: "seats", header: "Seats", align: "right", cell: (row) => row.seats },
    { id: "city", header: "City", cell: (row) => row.city },
  ];
  return (
    <div className={column}>
      {groups.map((rows, i) => (
        <DataTable
          key={i}
          label={`Accounts, part ${i + 1}`}
          columns={shared}
          rows={rows}
          rowLabel={(row) => row.name}
          columnGroup="accounts-demo"
          columnMenu={false}
          selectable
          bulkBar="none"
          selected={chosen}
          onSelectedChange={setChosen}
        />
      ))}
      <ActionBar
        selection={{ count: chosen.length, total: 6, onSelectAll: () => setChosen(groups.flat().map((row) => row.id)), onClear: () => setChosen([]) }}
        actions={<Button type="button" size="sm" onClick={() => setChosen([])}>Export</Button>}
      />
    </div>
  );
}

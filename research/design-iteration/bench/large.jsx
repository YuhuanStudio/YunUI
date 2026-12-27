// Long lists that the library draws itself: DataTable, MediaGallery, Picker.
import { useState } from "react";
import * as Y from "../../../dist/index.js";
import * as P from "../../../dist/patterns.js";
import { CodeBlock } from "../../../dist/content.js";

const COUNT = Number(new URLSearchParams(location.search).get("n") ?? 0);

export function DataTableScreen() {
  const [rows] = useState(() => Array.from({ length: COUNT || 1000 }, (_, i) => ({ id: `r${i}`, name: `Item ${i}`, state: i % 3 ? "Active" : "Paused", size: (i * 37) % 991 })));
  const [picked, setPicked] = useState([]);
  window.__ops = { all: () => setPicked((p) => (p.length ? [] : rows.map((r) => r.id))) };
  return <div className="p-4"><P.DataTable
    rows={rows} selectable selected={picked} onSelectedChange={setPicked} label="Items"
    columns={[{ id: "name", header: "Name", sortable: true, cell: (r) => r.name }, { id: "state", header: "State", cell: (r) => <Y.Badge variant={r.state === "Active" ? "success" : "warning"}>{r.state}</Y.Badge> }, { id: "size", header: "Size", sortable: true, align: "right", cell: (r) => r.size }]}
    rowMenu={(r) => <Y.DropdownMenuItem>Rename</Y.DropdownMenuItem>}
  /></div>;
}

export function Gallery() {
  const [items] = useState(() => Array.from({ length: COUNT || 500 }, (_, i) => ({ id: `g${i}`, url: "data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==", status: "succeeded", prompt: `Picture ${i}`, createdAt: "2026-01-01T00:00:00Z" })));
  const [picked, setPicked] = useState([]);
  const [tick, setTick] = useState(0);
  window.__ops = { tick: () => setTick((t) => t + 1), one: () => setPicked((p) => (p.length ? [] : ["g3"])) };
  return <div className="p-4" data-tick={tick}><P.MediaGallery items={items} selectedIds={picked} onSelectionChange={setPicked} onDownload={() => {}} onDelete={() => {}} onPreview={() => {}} /></div>;
}

export function PickerScreen() {
  const [value, setValue] = useState("v1");
  const options = Array.from({ length: COUNT || 5000 }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }));
  window.__ops = {};
  return <div className="p-4 w-80"><Y.Picker aria-label="pick" options={options} value={value} onChange={setValue} searchable /></div>;
}

// The first block of code in a language: how long the longest task is while it is coloured.
const SAMPLES = {
  typescript: `import { a } from "b";\n// comment\nexport const add = (a: number, b: number): number => a + b;\nclass X<T> extends Y { private n?: string = \`t \${1}\`; async f() { for (const x of await this.g()) { if (x?.y) throw new Error("no"); } } }\nconsole.log(add(1, 2) / 3, /re+/g);\n`,
  tsx: `export function App({ n }: { n: number }) {\n  const [s, set] = useState(0);\n  return <div className="a" onClick={() => set(s + 1)}>{n} and {s}<br /></div>;\n}\n`,
  python: `import os\n# c\ndef f(a: int = 1) -> str:\n    """doc"""\n    for x in range(10):\n        if x % 2: raise ValueError(f"no {x}")\n`,
};
export function CodeScreen() {
  const [shown, setShown] = useState(false);
  const lang = new URLSearchParams(location.search).get("lang") ?? "typescript";
  window.__ops = { show: () => setShown(true) };
  return <div className="p-4">{shown && <CodeBlock language={lang}>{SAMPLES[lang]}</CodeBlock>}</div>;
}

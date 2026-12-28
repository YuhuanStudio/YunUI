"use client";

import * as React from "react";
import { createContext, Suspense, use, useContext, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import ReactMarkdown, { defaultUrlTransform, type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkCjkFriendly from "remark-cjk-friendly";
import { HTML, loadHtml } from "./html-engine";
import rehypeSlug from "rehype-slug";
import { Check, Link2, ExternalLink } from "lucide-react";
import { useCopy } from "../lib/use-copy";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { Kbd } from "../primitives/kbd";
import { useContentT } from "./use-content-t";
import { CodeBlock, InlineCode, type CodeBlockEditPayload } from "./code-block";
import { MermaidDiagram } from "./mermaid-diagram";
import { CalloutBlock, parseCalloutType } from "./callout-block";
import { ContentImage } from "./content-image";
import { rehypeSanitizeMarkdown } from "./sanitize-markdown";
import { CHUNK_TAG, rehypeChunkFade, type ChunkFadeState } from "./rehype-chunk-fade";
import { decodeCodeFilenameClass, remarkCodeMeta } from "./remark-code-meta";
import { Formula } from "./formula";
import { loadMath } from "./math-engine";
import { ReplyTable } from "./reply-table";
import { TableActions } from "../lib/table-actions";

export interface MarkdownRendererProps {
  content: string;
  className?: string;
  /**
   * Rewrite image/link URLs before rendering (e.g. prefix a backend host or
   * proxy). Rewritten URLs still pass the renderer's safe-protocol filter.
   */
  urlTransform?: (url: string) => string;
  /**
   * Stable origin used to recognize same-origin absolute links, in SSR and the
   * browser alike (e.g. "https://example.com"). Without it, absolute HTTP(S)
   * links open externally; relative and fragment links remain internal.
   */
  linkOrigin?: string;
  /**
   * For text a model wrote or that came from a web page: a remote image URL can carry private
   * data in its query string and the browser would fetch it unasked. When true, only same-origin
   * (relative, or `linkOrigin` / the page's origin), `data:` and `blob:` images load; any other
   * becomes a plain link showing its host. Default false.
   */
  blockRemoteImages?: boolean;
  /**
   * When provided, code blocks show an "Edit" button that calls this with the
   * code payload (e.g. open it in an editor). Hidden if unset.
   */
  onCodeEdit?: (payload: CodeBlockEditPayload) => void;
  /**
   * Intercept a rendered Markdown link. Return a node to replace the default
   * link, or `undefined` to retain YunUI's normal internal/external link UI.
   * Useful for typed inline citations encoded as fragment links.
   */
  renderLink?: (link: {
    href?: string;
    children: React.ReactNode;
    isExternal: boolean;
  }) => React.ReactNode | undefined;
  /**
   * The answer is still arriving: text that is new since the last render fades in
   * (opacity + 1.5px blur, 120 ms) and a soft caret follows the last paragraph.
   * Text already on screen, and the first render, never animate.
   */
  streaming?: boolean;
  /**
   * The size of a Mermaid chart where the host knows it (its SVG `viewBox`), so the diagram's room is held
   * before it is drawn and nothing under it moves.
   */
  diagramSize?: (chart: string) => { width: number; height: number } | undefined;
  /** Copy and CSV download under each table. @defaultValue true */
  tableActions?: boolean;
}

// What the host passes reaches the three elements that need it through these, not through the element map: a map made
// again gives React new component types, and it then takes every paragraph, picture and code block of every answer
// down and builds it anew, for each token, whenever a host writes `renderLink={(link) => …}` inline.
const LinkHost = createContext<MarkdownRendererProps["renderLink"]>(undefined);
const PageHost = createContext<{ linkOrigin?: string; blockRemoteImages: boolean }>({ blockRemoteImages: false });
const CodeHost = createContext<{
  onEdit?: (payload: CodeBlockEditPayload) => void;
  diagramSize: (chart: string) => { width: number; height: number } | undefined;
}>({ diagramSize: () => undefined });
/** True inside the block that is still arriving with its code fence open. */
const Unfinished = createContext(false);

// design-ok: KaTeX takes a colour value, and this is its own default
const INLINE_MATH = { displayMode: false, errorColor: "#cc0000" };
// design-ok: as above
const DISPLAY_MATH = { displayMode: true, errorColor: "#cc0000" };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function MarkdownCode({ children, className: codeClass }: any) {
  const { onEdit, diagramSize } = useContext(CodeHost);
  const unfinished = useContext(Unfinished);
  const match = /language-(\w+)/.exec(codeClass || "");
  const language = match ? match[1] : "";
  const filenameClass = typeof codeClass === "string"
    ? codeClass.split(/\s+/).find((token: string) => token.startsWith("filename-"))
    : undefined;
  const filename = filenameClass ? decodeCodeFilenameClass(filenameClass) : undefined;
  const codeString = String(children).replace(/\n$/, "");

  if (/(^|\s)(math-inline|math-display|language-math)(\s|$)/.test(codeClass ?? "")) {
    return <Formula tex={String(children)} options={codeClass.includes("math-inline") ? INLINE_MATH : DISPLAY_MATH} />;
  }

  if (language === "mermaid" && !unfinished) {
    return <MermaidDiagram chart={codeString} intrinsicSize={diagramSize(codeString)} />;
  }

  if (codeClass || codeString.includes("\n")) {
    const showLineNumbers = codeClass?.includes("showLineNumbers");
    const highlightMatch = codeClass?.match(/\{([^}]+)\}/);
    const highlightLines = highlightMatch
      ? parseLineHighlights(highlightMatch[1], codeString.split("\n").length)
      : [];

    return (
      <CodeBlock
        language={language}
        showLineNumbers={showLineNumbers}
        highlightLines={highlightLines}
        filename={filename}
        onEdit={onEdit}
      >
        {codeString}
      </CodeBlock>
    );
  }

  return <InlineCode>{children}</InlineCode>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function MarkdownImage({ node: _node, ...props }: any) {
  const { blockRemoteImages, linkOrigin } = useContext(PageHost);
  if (blockRemoteImages && !isLocalImage(props.src, linkOrigin)) {
    return <RemoteImageLink src={props.src} alt={props.alt} />;
  }
  // srcset could name a remote file the src check never saw
  return <ContentImage {...props} srcSet={blockRemoteImages ? undefined : props.srcSet} />;
}

const MarkdownLink: Components["a"] = ({ href, children, node: _node, ...props }) => {
  const { linkOrigin } = useContext(PageHost);
  const renderLink = useContext(LinkHost);
  let isExternal = Boolean(href && /^(https?:)?\/\//i.test(href));
  if (isExternal && linkOrigin) {
    try {
      isExternal = new URL(href!, linkOrigin).origin !== new URL(linkOrigin).origin;
    } catch {
      // A malformed origin must not change server/client rendering.
    }
  }
  const override = renderLink?.({ href, children, isExternal: Boolean(isExternal) });
  if (override !== undefined) return override;

  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="text-foreground underline decoration-(--border-default) underline-offset-2 hover:decoration-(--text-primary) inline-flex items-center gap-0.5"
      {...props}
    >
      {children}
      {isExternal && (
        <ExternalLink className="w-3 h-3 inline-block ml-0.5" />
      )}
    </a>
  );
};

/** The newest words of a streaming answer. Keyed inside, as the tree around it keys its children by their place. */
const Chunk = ({ className, children, "data-at": at }: { className?: string; children?: React.ReactNode; "data-at"?: number }) => (
  <span key={at} className={className}>{children}</span>
);

const ELEMENTS: Components = {
  ...({ [CHUNK_TAG]: Chunk } as Components),
  p: ({ children }) => (
    <div className="mb-4 last:mb-0 leading-relaxed">{children}</div>
  ),

  h1: ({ children, id }) => (
    <h1
      id={id}
      className="group flex items-center gap-2 text-2xl font-bold mt-8 mb-4 first:mt-0 scroll-mt-20"
    >
      {children}
      {id && <HeadingAnchor id={id} />}
    </h1>
  ),
  h2: ({ children, id, className: headingClass }) => (
    <h2
      id={id}
      className={cn("group flex items-center gap-2 text-xl font-bold mt-6 mb-3 scroll-mt-20", headingClass)}
    >
      {children}
      {id && <HeadingAnchor id={id} />}
    </h2>
  ),
  h3: ({ children, id }) => (
    <h3
      id={id}
      className="group flex items-center gap-2 text-lg font-semibold mt-5 mb-2 scroll-mt-20"
    >
      {children}
      {id && <HeadingAnchor id={id} />}
    </h3>
  ),
  h4: ({ children, id }) => (
    <h4
      id={id}
      className="group flex items-center gap-2 text-base font-semibold mt-4 mb-2 scroll-mt-20"
    >
      {children}
      {id && <HeadingAnchor id={id} />}
    </h4>
  ),
  h5: ({ children, id }) => (
    <h5
      id={id}
      className="group flex items-center gap-2 text-sm font-semibold mt-3 mb-1 scroll-mt-20"
    >
      {children}
      {id && <HeadingAnchor id={id} />}
    </h5>
  ),
  h6: ({ children, id }) => (
    <h6
      id={id}
      className="group flex items-center gap-2 text-sm font-medium mt-3 mb-1 scroll-mt-20"
    >
      {children}
      {id && <HeadingAnchor id={id} />}
    </h6>
  ),

  pre: ({ children }) => <>{children}</>,

  blockquote: ({ children }) => {
    const childArray = React.Children.toArray(children);
    // react-markdown emits whitespace ("\n") text nodes between blocks, so the
    // first child is often NOT the paragraph — find the first real element.
    const firstEl = childArray.find((c) => React.isValidElement(c));

    if (React.isValidElement<{ children?: React.ReactNode }>(firstEl)) {
      const paraKids = React.Children.toArray(firstEl.props.children);
      // The callout marker lives in the leading text run, before the first
      // newline (GitHub puts `[!TYPE]` on its own line inside the quote).
      const leadStr = typeof paraKids[0] === "string" ? paraKids[0] : "";
      const { type: calloutType, title } = parseCalloutType(
        leadStr.split("\n")[0].trim(),
      );

      if (calloutType) {
        // Keep every non-marker node (inline code, emphasis, links…) intact:
        // strip only the marker's line from the leading string, preserve the rest.
        const rest = leadStr.includes("\n")
          ? leadStr.slice(leadStr.indexOf("\n") + 1)
          : "";
        const body = [rest, ...paraKids.slice(1)];
        const hasFirstPara = rest !== "" || paraKids.length > 1;
        // Any further paragraphs/blocks in the quote (marker-only first line case).
        const otherBlocks = childArray.filter(
          (c) => c !== firstEl && React.isValidElement(c),
        );

        return (
          <CalloutBlock type={calloutType} title={title || undefined}>
            {hasFirstPara && <p>{body}</p>}
            {otherBlocks}
          </CalloutBlock>
        );
      }
    }

    return (
      <blockquote className="relative my-4 pl-5 text-soft">
        <span aria-hidden="true" className="absolute inset-y-0.5 left-(--line-x) w-(--line) rounded-(--line-end) bg-(--border-default)" />
        {children}
      </blockquote>
    );
  },

  table: ({ children }) => <ReplyTable>{children}</ReplyTable>,
  thead: ({ children }) => <thead>{children}</thead>,
  // `style` carries the column's alignment
  th: ({ children, style }) => (
    <th style={style} className="px-3 py-2 text-left text-ui font-semibold text-foreground">
      {children}
    </th>
  ),
  td: ({ children, style }) => (
    // the rule between rows starts at the text and ends before the edge: drawn by the cells, not as a border
    <td style={style} className="bg-[linear-gradient(var(--border-hairline),var(--border-hairline))] bg-no-repeat [background-size:100%_1px] first:[background-position:12px_0] first:[background-size:calc(100%-12px)_1px] last:[background-size:calc(100%-12px)_1px] only:[background-size:calc(100%-24px)_1px] px-3 py-2 text-ui">{children}</td>
  ),

  ul: ({ children }) => (
    <ul className="my-3 ml-6 list-disc space-y-1 [&>li]:pl-1">{children}</ul>
  ),
  ol: ({ children, start }) => (
    <ol start={start} className="my-3 ml-6 list-decimal space-y-1 [&>li]:pl-1">
      {children}
    </ol>
  ),
  li: ({ children, className: liClass, id }) => {
    const isTaskItem = liClass?.includes("task-list-item");
    return (
      <li
        id={id}
        className={cn(
          "leading-relaxed",
          // not a flex row: each piece of bold or code in the item would become a column of its own
          isTaskItem && "relative -ml-6 list-none pl-[26px]!",
        )}
      >
        {children}
      </li>
    );
  },

  input: ({ node: _node, type, checked, ...props }) => {
    if (type === "checkbox") {
      // Drawn like YunUI's Checkbox. It is a Markdown task marker, not a control: it cannot be toggled and
      // has no name of its own (the text beside it carries the meaning), so it is hidden from assistive
      // tech and skipped by Tab.
      return (
        <span aria-hidden="true" className="absolute left-0 top-0.5 flex size-[18px]">
          <input
            type="checkbox"
            checked={checked}
            readOnly
            tabIndex={-1}
            {...props}
            className="peer pointer-events-none m-0 size-[18px] appearance-none rounded-md border-2 border-edge checked:border-primary checked:bg-primary"
          />
          <Check size={13} strokeWidth={3} className="pointer-events-none absolute left-[2.5px] top-[2.5px] hidden text-primary-foreground peer-checked:block" />
        </span>
      );
    }
    return <input type={type} {...props} />;
  },

  // design-ok: a rule the author wrote into the prose, not one dividing a surface
  hr: () => <hr className="my-6 border-t border-hairline" />,

  kbd: ({ children }) => <Kbd>{children}</Kbd>,

  mark: ({ children }) => (
    <mark className="rounded-sm bg-warning-soft px-0.5 text-foreground">
      {children}
    </mark>
  ),

  details: ({ children }) => (
    <details className="my-4 overflow-hidden rounded-2xl border border-border bg-card px-3 open:pb-2">
      {children}
    </details>
  ),
  summary: ({ children }) => (
    <summary className="-mx-3 cursor-pointer select-none px-3 py-2 font-medium transition-colors hover:bg-hover focus-ring-inset [details[open]>&]:mb-2">
      {children}
    </summary>
  ),

  abbr: ({ children, title }) => (
    <abbr
      title={title}
      // design-ok: the underline of an abbreviation
      className="border-b border-dotted border-(--text-tertiary) cursor-help"
    >
      {children}
    </abbr>
  ),

  sub: ({ children }) => <sub className="text-xs">{children}</sub>,
  sup: ({ children }) => <sup className="text-xs">{children}</sup>,

  del: ({ children }) => (
    <del className="text-muted-foreground line-through">{children}</del>
  ),

  code: MarkdownCode,
  img: MarkdownImage,
  a: MarkdownLink,
};

/**
 * Full markdown renderer: GFM (tables, task lists, strikethrough), math (KaTeX),
 * Shiki code blocks, Mermaid diagrams, GitHub-style callouts, heading anchors,
 * and lazy, zoomable images. Requires `katex/dist/katex.min.css` and the YunUI
 * content styles to be imported by the host app.
 */
export function MarkdownRenderer({
  content,
  className,
  urlTransform,
  linkOrigin,
  blockRemoteImages = false,
  onCodeEdit,
  renderLink,
  streaming = false,
  diagramSize,
  tableActions = true,
}: MarkdownRendererProps) {
  // a place around it that has its own actions has the last word
  const offered = useContext(TableActions) && tableActions;
  // Each top-level block is parsed on its own, so a token re-parses only the block it lands in.
  const { blocks, open } = useMemo(() => splitBlocks(content), [content]);
  // the first dollar sign of an answer fetches KaTeX, before the formula it opens has closed
  const maths = content.includes("$");
  useEffect(() => { if (maths) void loadMath(); }, [maths]);
  const tags = HTML.test(content);
  useEffect(() => { if (tags) void loadHtml(); }, [tags]);
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; }, []);
  const latest = useRef({ onCodeEdit, diagramSize });
  useIsomorphicLayoutEffect(() => { latest.current = { onCodeEdit, diagramSize }; });
  const editable = !!onCodeEdit;
  const codeHost = useMemo(() => ({
    onEdit: editable ? (payload: CodeBlockEditPayload) => latest.current.onCodeEdit?.(payload) : undefined,
    diagramSize: (chart: string) => latest.current.diagramSize?.(chart),
  }), [editable]);
  const pageHost = useMemo(() => ({ linkOrigin, blockRemoteImages }), [linkOrigin, blockRemoteImages]);
  const toUrl = useSettledTransform(urlTransform);

  return (
    <div
      data-yunui-streaming={streaming ? "true" : undefined}
      className={cn(
        // NOT prose. This renderer styles every element itself via the component
        // map below, so Tailwind Typography would double-style everything — the
        // table got a second frame + 28px dead-space margin, callout titles got
        // shoved off their icon, and code blocks looked different inside prose vs
        // out. `not-prose` makes our mappings the single source of truth, even
        // when a host app wraps the output in `.prose`.
        "not-prose text-sm leading-relaxed text-foreground",
        className,
      )}
    >
      <TableActions.Provider value={offered}>
      <LinkHost.Provider value={renderLink}>
        <PageHost.Provider value={pageHost}>
          <CodeHost.Provider value={codeHost}>
            {blocks.map((block, index) => (
              <MarkdownBlock
                key={index}
                text={block.text}
                repeats={block.repeats}
                unfinished={streaming && open && index === blocks.length - 1}
                streaming={streaming}
                mounted={mounted}
                urlTransform={toUrl}
              />
            ))}
          </CodeHost.Provider>
        </PageHost.Provider>
      </LinkHost.Provider>
      </TableActions.Provider>
    </div>
  );
}

interface Parse { text: string; repeats: number; streaming: boolean; fade: ChunkFadeState; urlTransform: (url: string) => string }

const never = () => () => {};

/**
 * The HTML parser for a block that has tags, undefined until it is here. A server and the hydration that follows wait
 * for it, so the server's HTML stands. A block drawn in the browser does not: waiting would put a stand-in up and
 * then build the whole block anew, and a code block in it would fold again and be coloured twice.
 */
function useHtmlParser(wanted: boolean) {
  const hydrating = useSyncExternalStore(never, () => false, () => true);
  const [, arrived] = useReducer((n: number) => n + 1, 0);
  // once rehype-raw is in, this reads it without suspending
  const loading = wanted ? loadHtml() : undefined;
  const settled = loading as { status?: string; value?: Awaited<ReturnType<typeof loadHtml>> } | undefined;
  const ready = settled?.status === "fulfilled";
  useEffect(() => {
    if (!loading || ready) return;
    let gone = false;
    void loading.then(() => { if (!gone) arrived(); });
    return () => { gone = true; };
  }, [loading, ready]);
  return loading && (hydrating ? use(loading) : settled?.value);
}

function Parsed({ html, text, repeats, streaming, fade, urlTransform }: Parse & { html: boolean }) {
  const raw = useHtmlParser(html);
  return (
    <ReactMarkdown
      // remarkCjkFriendly: **粗體（全形標點）**是… — CommonMark won't close emphasis before CJK text after full-width punctuation
      remarkPlugins={[remarkGfm, remarkCjkFriendly, ...(text.includes("$") ? [remarkMath] : []), remarkCodeMeta]}
      rehypePlugins={[
        // a second HTML parser over the block: only where there is HTML
        raw ?? rehypeTagsAsText,
        rehypeSlug,
        ...(repeats ? [rehypeRepeatedAnchor(repeats)] : []),
        rehypeSanitizeMarkdown,
        ...(streaming ? [rehypeChunkFade(fade)] : []),
      ]}
      urlTransform={urlTransform}
      components={ELEMENTS}
    >
      {text}
    </ReactMarkdown>
  );
}

const MarkdownBlock = React.memo(function MarkdownBlock({ text, repeats, unfinished, streaming, mounted, urlTransform }: {
  text: string;
  /** How often the anchor of its first heading was used by the blocks before. */
  repeats: number;
  unfinished: boolean;
  streaming: boolean;
  /** True once the answer has been on screen: a block that arrives after that fades in whole. */
  mounted: React.RefObject<boolean>;
  urlTransform: (url: string) => string;
}) {
  const fade = useRef<ChunkFadeState | null>(null);
  fade.current ??= { prev: mounted.current ? 0 : -1, total: 0, flip: false };
  if (!streaming) fade.current.prev = -1;
  useEffect(() => {
    const st = fade.current!;
    if (!streaming) return;
    if (st.total !== st.prev) st.flip = !st.flip;
    st.prev = st.total;
  });
  const parsed: Parse = { text, repeats, streaming, fade: fade.current, urlTransform };
  return (
    <Unfinished.Provider value={unfinished}>
      {/* until the parser is here, tags read as text; only hydration ever waits at this boundary */}
      <Suspense fallback={<Parsed html={false} {...parsed} />}>
        <Parsed html={HTML.test(text)} {...parsed} />
      </Suspense>
    </Unfinished.Provider>
  );
});

const LIST_ITEM = /^\s*([-+*]|\d{1,9}[.)])(\s|$)/;

/**
 * The host's URL rewriting under one identity. It runs while a block is parsed, so an inline function would parse
 * every block again on each render. A new function counts as a change only if it rewrites a URL already seen to
 * something else.
 */
function useSettledTransform(host?: (url: string) => string): (url: string) => string {
  const [state] = useState(() => ({ host, seen: new Map<string, string>(), run: undefined as ((url: string) => string) | undefined }));
  const rewrite = (url: string) => defaultUrlTransform(host ? host(url) : url);
  if (state.host !== host) {
    state.host = host;
    for (const [url, was] of state.seen) {
      if (rewrite(url) === was) continue;
      state.run = undefined;
      state.seen.clear();
      break;
    }
  }
  return (state.run ??= (url) => {
    const out = defaultUrlTransform(state.host ? state.host(url) : url);
    state.seen.set(url, out);
    return out;
  });
}

type HastNode = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[] };
/** What stands until the HTML parser is here: tags as the text they are, so nothing the answer says goes missing. */
const rehypeTagsAsText = () => (tree: HastNode) => {
  const walk = (node: HastNode) => {
    if (node.type === "raw") node.type = "text";
    node.children?.forEach(walk);
  };
  walk(tree);
};

/** "example" used twice before becomes "example-2", as it would if the whole answer were parsed at once. */
const rehypeRepeatedAnchor = (repeats: number) => () => (tree: HastNode) => {
  const heading = tree.children?.find((node) => /^h[1-6]$/.test(node.tagName ?? ""));
  if (heading?.properties?.id) heading.properties.id = `${String(heading.properties.id)}-${repeats}`;
};

interface Block { text: string; repeats: number }
const VOID_TAG = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;

/** How many HTML elements a line leaves open. */
function htmlDepth(line: string): number {
  let depth = 0;
  for (const [, close, tag, self] of line.matchAll(/<(\/?)([A-Za-z][\w-]*)(?:"[^"]*"|'[^']*'|[^>"'])*?(\/?)>/g)) {
    if (!self && !VOID_TAG.test(tag)) depth += close ? -1 : 1;
  }
  return depth;
}

/**
 * Cuts Markdown into blocks that parse the same alone as together: at a blank line followed by an unindented
 * line, outside fenced code, display math and open HTML elements. What one block needs of another goes with it: a
 * link definition to the blocks that use it, a count to a heading whose anchor is taken. Only footnotes, numbered
 * and collected over the whole text, keep it in one piece. `open`: the text ends inside a code fence.
 */
export function splitBlocks(source: string): { blocks: Block[]; open: boolean } {
  const lines = source.split("\n");
  const blocks: Block[] = [];
  const anchors = new Map<string, number>();
  const definitions = new Map<string, string>();
  let start = 0;
  let fence = "";
  let math = false;
  let blank = false;
  let list = false;
  let html = 0;
  let repeats = 0;
  let footnotes = false;
  const cut = (end: number) => {
    blocks.push({ text: lines.slice(start, end).join("\n").trimEnd(), repeats });
    start = end;
    list = false;
    html = 0;
    repeats = 0;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (fence) {
      if (trimmed.startsWith(fence) && trimmed === fence[0].repeat(trimmed.length)) fence = "";
      continue;
    }
    if (math) {
      if (trimmed.endsWith("$$")) math = false;
      continue;
    }
    if (!trimmed) {
      blank = true;
      continue;
    }
    const item = LIST_ITEM.test(line);
    // a list with blank lines between its items is one list: its numbers and spacing depend on all of it
    if (blank && i > start && html <= 0 && !/^\s/.test(line) && !(item && list)) cut(i);
    const definition = /^ {0,3}\[([^\]\n]+)\]:/.exec(line)?.[1];
    if (definition?.startsWith("^")) footnotes = true;
    else if (definition && !definitions.has(definition.toLowerCase())) definitions.set(definition.toLowerCase(), line);
    if (html > 0 || /^ {0,3}<[A-Za-z!/?]/.test(line)) {
      // a comment or a declaration has no end to count: it stays with what follows
      html = /^ {0,3}<[!?]/.test(line) && !/(-->|\?>|>)\s*$/.test(line) ? Infinity : html + htmlDepth(line);
    }
    const heading = /^ {0,3}#{1,6}\s+(.*)/.exec(line)?.[1]
      ?? (/^ {0,3}(=+|-+)\s*$/.test(line) && !blank ? lines[i - 1] : undefined);
    if (heading !== undefined) {
      const anchor = heading.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
      const used = anchors.get(anchor) ?? 0;
      if (i <= start + 1) repeats = used;
      anchors.set(anchor, used + 1);
    }
    blank = false;
    list ||= item;
    fence = /^\s*(?:(?:[-+*]|\d{1,9}[.)])\s+|>\s*)*(`{3,}(?=[^`]*$)|~{3,})/.exec(line)?.[1] ?? "";
    math = !fence && trimmed.startsWith("$$") && !trimmed.slice(2).includes("$$");
  }
  const open = fence !== "";
  if (footnotes) return { blocks: [{ text: source, repeats: 0 }], open };
  cut(lines.length);
  if (definitions.size > 0) {
    for (const block of blocks) {
      const lower = block.text.toLowerCase();
      const used = [...definitions].filter(([id, line]) => lower.includes(`[${id}]`) && !block.text.includes(line));
      if (used.length > 0) block.text += `\n\n${used.map(([, line]) => line).join("\n")}`;
    }
  }
  return { blocks, open };
}

/** Same-origin, data: and blob: images are the only ones that may load when remote images are blocked. */
function isLocalImage(src: unknown, linkOrigin?: string): boolean {
  if (typeof src !== "string" || !src) return true;
  if (/^(data|blob):/i.test(src)) return true;
  // protocol-relative (//host/x) is remote; so is anything with a scheme other than the page's own origin
  if (src.startsWith("//")) return false;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(src)) return true;
  const origin = linkOrigin ?? (typeof window === "undefined" ? undefined : window.location.origin);
  try {
    return origin !== undefined && new URL(src).origin === new URL(origin).origin;
  } catch {
    return false;
  }
}

function RemoteImageLink({ src, alt }: { src: unknown; alt?: string }) {
  const href = typeof src === "string" ? src : "";
  let host = href;
  try {
    host = new URL(href, "http://invalid.invalid").host || href;
  } catch {
    /* keep the raw text */
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      data-remote-image="blocked"
      className="text-foreground underline decoration-(--border-default) underline-offset-2 hover:decoration-(--text-primary) inline-flex items-center gap-0.5"
    >
      {alt ? `${alt} (${host})` : host}
      <ExternalLink className="w-3 h-3 inline-block ml-0.5" />
    </a>
  );
}

function HeadingAnchor({ id }: { id: string }) {
  const { state, copy } = useCopy();
  const copied = state === "copied";
  const t = useContentT();

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    // With no clipboard at all, the address bar still gets the link.
    if (!(await copy(url))) window.location.hash = id;
  };

  return (
    <a
      href={`#${id}`}
      onClick={handleClick}
      className={cn(
        "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity rounded focus-ring",
        "text-muted-foreground hover:text-foreground",
        copied && "text-success",
      )}
      aria-label={t("linkToHeading", "Copy link to this heading")}
    >
      <Link2 className="w-4 h-4" />
    </a>
  );
}

function parseLineHighlights(input: string, lineCount: number): number[] {
  const lines = new Set<number>();
  for (const part of input.split(",")) {
    const trimmed = part.trim();
    if (trimmed.includes("-")) {
      const [start, end] = trimmed.split("-").map((n) => Number(n.trim()));
      if (Number.isSafeInteger(start) && Number.isSafeInteger(end) && start > 0 && end >= start) {
        for (let i = start; i <= Math.min(end, lineCount); i++) lines.add(i);
      }
    } else {
      const num = Number(trimmed);
      if (Number.isSafeInteger(num) && num > 0 && num <= lineCount) lines.add(num);
    }
  }
  return [...lines];
}

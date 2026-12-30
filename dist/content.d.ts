import * as React from 'react';
import { CodeBlockEditPayload } from './code.js';
export { CodeBlock, CodeBlockProps, InlineCode } from './code.js';
export { C as CalloutBlock, a as CalloutBlockProps, b as CalloutType, p as parseCalloutType } from './callout-block-CNi_lZgU.js';
import { M as MediaAction } from './media-action-DorqQds0.js';
export { C as CodeLine } from './code-block-CPEYKppD.js';

interface MarkdownRendererProps {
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
    diagramSize?: (chart: string) => {
        width: number;
        height: number;
    } | undefined;
    /** Copy and CSV download under each table. @defaultValue true */
    tableActions?: boolean;
}
/**
 * Full markdown renderer: GFM (tables, task lists, strikethrough), math (KaTeX),
 * Shiki code blocks, Mermaid diagrams, GitHub-style callouts, heading anchors,
 * and lazy, zoomable images. Requires `katex/dist/katex.min.css` and the YunUI
 * content styles to be imported by the host app.
 */
declare function MarkdownRenderer({ content, className, urlTransform, linkOrigin, blockRemoteImages, onCodeEdit, renderLink, streaming, diagramSize, tableActions, }: MarkdownRendererProps): React.JSX.Element;

interface MathRendererProps {
    math: string;
    block?: boolean;
    className?: string;
}
/**
 * Render a LaTeX expression with KaTeX. Requires `katex/dist/katex.min.css` to
 * be imported by the host app.
 */
declare function MathRenderer(props: MathRendererProps): React.JSX.Element;
/** Inline math (`$…$`) — used by the markdown renderer's math plugin. */
declare function InlineMath({ value }: {
    value: string;
}): React.JSX.Element;
/** Block/display math (`$$…$$`) — used by the markdown renderer's math plugin. */
declare function BlockMath({ value }: {
    value: string;
}): React.JSX.Element;

interface MermaidDiagramProps {
    chart: string;
    className?: string;
    /** Click the diagram to open a full-screen zoomable view. @defaultValue true */
    enableZoom?: boolean;
    /**
     * What the drawing shows, in words. The drawing is then an image of that name; the zoom button and the viewer are
     * named after it too.
     */
    label?: string;
    /** The drawing's own width and height (its SVG `viewBox`), to hold its room before it is first drawn. */
    intrinsicSize?: {
        width: number;
        height: number;
    };
}
/**
 * Render a Mermaid diagram (flowchart, sequence, gantt, …). The `mermaid`
 * library is loaded on demand the first time a diagram renders, so it never
 * ships in the initial bundle. Re-themes automatically for light/dark.
 */
declare function MermaidDiagram({ chart, className, enableZoom, intrinsicSize, label, }: MermaidDiagramProps): React.JSX.Element;

interface LightboxItem {
    src: string;
    alt?: string;
    /** @defaultValue "image" */
    type?: "image" | "video";
    /** A video's still before it plays. */
    poster?: string;
    /** Words under this item. */
    caption?: React.ReactNode;
    /** The file name this item is saved under; wins over the viewer's `downloadName`. */
    downloadName?: string;
}
interface ImageLightboxProps {
    /** A list to page through, instead of `src`: buttons, arrow keys and "2 of 5". */
    items?: readonly LightboxItem[];
    /** The item shown (controlled). */
    index?: number;
    /** The item shown on each opening when `index` is not given. @defaultValue 0 */
    defaultIndex?: number;
    onIndexChange?: (index: number) => void;
    /** What `src` is. @defaultValue "image" */
    type?: "image" | "video";
    /**
     * Host buttons in the toolbar: a list of `MediaAction`, or your own nodes; a function gets the item on screen.
     * Your own nodes stand on the dark: `<IconButton tone="onDark">` matches the built-in buttons.
     */
    actions?: React.ReactNode | readonly MediaAction[] | ((item: LightboxItem, index: number) => React.ReactNode | readonly MediaAction[]);
    /** The file name the download is saved under. @defaultValue the `alt`, else "image" or "video" */
    downloadName?: string;
    /** Image URL to view. Omit when providing custom `children` (e.g. an SVG). */
    src?: string;
    alt?: string;
    /** Words under the picture, in place of the `alt` line. An item's own `caption` wins while it is shown. */
    caption?: React.ReactNode;
    /**
     * The address of an item, asked for only when it is needed: the one shown and its two neighbours. For signed or
     * fetched pictures. Until it answers, `item.src` is shown as a stand-in (a thumbnail, or "" for none).
     * Answers are kept until the viewer shuts.
     */
    loadSrc?: (item: LightboxItem, index: number) => string | Promise<string>;
    /** Fetch the two neighbours' pictures ahead. @defaultValue true with `loadSrc`, else false */
    preload?: boolean;
    /** `false` takes the download button away; a function replaces what it does. @defaultValue true */
    download?: boolean | ((item: LightboxItem, index: number) => void);
    /** Accessible dialog name; defaults to alt or the host's content translation. */
    label?: string;
    isOpen: boolean;
    onClose: () => void;
    /**
     * Custom zoomable content instead of an `<img src>` — e.g. an inline SVG
     * diagram. Download is only offered when `src` is set.
     */
    children?: React.ReactNode;
}
/**
 * Full-screen viewer with zoom, rotate, download and keyboard shortcuts
 * (Esc / +/- / R). Views an image (`src`) or any custom `children` (e.g. an
 * inline SVG diagram). Rendered into a portal on `document.body`.
 */
declare function ImageLightbox({ src: ownSrc, alt: ownAlt, caption: ownCaption, label, isOpen, onClose, children, items, index, defaultIndex, onIndexChange, type: ownType, actions, loadSrc, preload, download, downloadName }: ImageLightboxProps): React.JSX.Element | null;

interface ContentImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    /** Open a zoom/rotate/download lightbox on click or keyboard activation. @defaultValue true */
    enableLightbox?: boolean;
    /** Accessible name for the zoom action. Defaults to a translated label plus the image alt text. */
    zoomLabel?: string;
}
/**
 * Lazy, flicker-free image for rendered content. Defers loading until the image
 * scrolls near the viewport, fades in on load, shows a spinner placeholder, and
 * (by default) opens a full-screen lightbox on click or keyboard activation.
 *
 * URLs are used as-is — resolve/rewrite them upstream (e.g. via the markdown
 * renderer's `urlTransform`).
 */
declare const ContentImage: React.MemoExoticComponent<({ enableLightbox, zoomLabel, className, style, alt, src, srcSet, onError, onLoad, onClick, onKeyDown, role, tabIndex, "aria-label": ariaLabel, ...rest }: ContentImageProps) => React.JSX.Element | null>;

interface InlineCitationProps {
    /** Compact label shown beside the supported claim. */
    label: string;
    /** Full source title shown in the evidence preview. */
    title: string;
    /** Exact source location, for example a hostname or PDF page. */
    meta?: string;
    /** Bounded source excerpt that substantiates the adjacent claim. */
    description?: string;
    /** Optional source icon or favicon. */
    icon?: React.ReactNode;
    /** Open a document location or external URL. */
    onOpen?: () => void;
    className?: string;
}
/**
 * Claim-adjacent evidence marker for grounded AI content.
 *
 * The compact trigger stays in the reading flow. Hover/focus previews the
 * concrete source and clicking delegates navigation to the host application.
 */
declare function InlineCitation({ label, title, meta, description, icon, onOpen, className, }: InlineCitationProps): React.JSX.Element;

export { BlockMath, CodeBlockEditPayload, ContentImage, type ContentImageProps, ImageLightbox, type ImageLightboxProps, InlineCitation, type InlineCitationProps, InlineMath, type LightboxItem, MarkdownRenderer, type MarkdownRendererProps, MathRenderer, type MathRendererProps, MediaAction, MermaidDiagram, type MermaidDiagramProps };

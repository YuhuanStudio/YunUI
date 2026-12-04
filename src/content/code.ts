// Code-only entry: `CodeBlock` and `InlineCode` without the markdown / KaTeX / Mermaid stack that
// the full `@yuhuanowo/yunui/content` entry statically imports. A host that only shows code
// (a console, a docs page) loads this and keeps those engines out of the page.
// Also import `@yuhuanowo/yunui/content.css`.

export {
  CodeBlock,
  InlineCode,
  type CodeBlockProps,
  type CodeBlockEditPayload,
} from "./code-block";

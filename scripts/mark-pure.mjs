/**
 * Lets a consumer's bundler drop the components it does not import.
 *
 * `var Button = forwardRef(...)` and `Button.displayName = "Button"` run when the module loads, so
 * a bundler must keep them, and importing one button shipped every select, slider and menu of the
 * chunk with their Radix packages. Nothing in this library does work at module level that anybody
 * can observe (package.json `sideEffects` says the same per file), so this pass over the built files:
 *
 * - marks calls that initialise a module-level variable as `@__PURE__`;
 * - moves `X.displayName = ...` into X's own initialiser, or drops it where it repeats the name
 *   of the function it is set on.
 *
 * Edits keep every line where it was, so the source maps still point at the right line.
 */
import ts from "typescript";

const PURE = "/* @__PURE__ */ ";

/** @param {string} code the text of one built module */
export function markPure(code) {
  const file = ts.createSourceFile("chunk.js", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  /** @type {{ at: number, end: number, text: string }[]} */
  const edits = [];

  /** Calls that run at load time inside `node`: not the ones inside functions and classes. */
  const markCalls = (node) => {
    if (ts.isFunctionLike(node) || ts.isClassLike(node)) return;
    if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
      const start = node.getStart(file);
      if (!code.slice(node.getFullStart(), start).includes("@__PURE__")) edits.push({ at: start, end: start, text: PURE });
    }
    ts.forEachChild(node, markCalls);
  };

  // The wrapper's local must be a name the module does not use: inside it, the initialiser reads the module's own.
  let local = "yunuiPart";
  while (code.includes(local)) local += "_";

  const names = new Map();
  for (const statement of file.statements) {
    if (!isDisplayName(statement)) continue;
    const { left, right } = statement.expression;
    names.set(left.expression.text, { statement, value: right });
  }

  const moved = new Set();
  for (const statement of file.statements) {
    if (ts.isFunctionDeclaration(statement)) {
      const label = names.get(statement.name?.text);
      if (label && ts.isStringLiteral(label.value) && label.value.text === statement.name.text) moved.add(label.statement);
    }
    if (!ts.isVariableStatement(statement)) continue;
    for (const { name, initializer } of statement.declarationList.declarations) {
      if (!initializer) continue;
      const label = ts.isIdentifier(name) ? names.get(name.text) : undefined;
      markCalls(initializer);
      if (!label) continue;
      const value = label.value.getText(file).replace(/\s*\n\s*/g, " ");
      edits.push({ at: initializer.getStart(file), end: initializer.getStart(file), text: `${PURE}(() => { const ${local} = ` });
      edits.push({ at: initializer.end, end: initializer.end, text: `; ${local}.displayName = ${value}; return ${local}; })()` });
      moved.add(label.statement);
    }
  }
  for (const statement of moved) {
    const start = statement.getStart(file);
    edits.push({ at: start, end: statement.end, text: code.slice(start, statement.end).replace(/[^\n]/g, "") });
  }

  // Applied back to front; edits at one place keep the order they were made in, outermost first.
  const ordered = edits.map((edit, index) => ({ ...edit, index }));
  ordered.sort((a, b) => b.at - a.at || rank(a) - rank(b) || a.index - b.index);
  let out = code;
  for (const { at, end, text } of ordered) out = out.slice(0, at) + text + out.slice(end);
  return out;
}

/** The wrapper opens before the marks of the call it wraps, so it is inserted after them. */
const rank = (edit) => (edit.text.startsWith(`${PURE}(() =>`) ? 1 : 0);

function isDisplayName(statement) {
  return (
    ts.isExpressionStatement(statement) &&
    ts.isBinaryExpression(statement.expression) &&
    statement.expression.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
    ts.isPropertyAccessExpression(statement.expression.left) &&
    ts.isIdentifier(statement.expression.left.expression) &&
    statement.expression.left.name.text === "displayName"
  );
}

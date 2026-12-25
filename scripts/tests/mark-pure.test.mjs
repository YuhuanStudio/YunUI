import assert from "node:assert/strict";
import test from "node:test";
import { markPure } from "../mark-pure.mjs";

const run = (code, name) => new Function("make", `${code}\nreturn ${name};`)((props) => ({ ...props }));

test("a display name moves into the initialiser and every line stays where it was", () => {
  const out = markPure('var A = make({\n  a: 1\n});\nA.displayName = "Alpha";\nvar B = 2;');
  assert.deepEqual(run(out, "A"), { a: 1, displayName: "Alpha" });
  assert.doesNotMatch(out, /^A\.displayName/m);
  assert.equal(out.split("\n").indexOf("var B = 2;"), 4);
});

test("only calls that run at load time are marked, once", () => {
  const out = markPure("var m = { a: make({}), f: () => make({}) };");
  assert.equal(out, "var m = { a: /* @__PURE__ */ make({}), f: () => make({}) };");
  assert.equal(markPure(out), out);
});

test("a name that repeats the function's own is dropped, another is kept", () => {
  assert.equal(markPure('function A() {}\nA.displayName = "A";').trim(), "function A() {}");
  assert.match(markPure('function A() {}\nA.displayName = "B";'), /A\.displayName = "B"/);
});

test("the wrapper does not hide a name the initialiser reads", () => {
  // A compiled component calls React's memo cache through an import that may be named `c`.
  const out = markPure('var c = () => 1;\nvar A = make({ read: () => c() });\nA.displayName = "Alpha";');
  assert.equal(run(out, "A").read(), 1);
  assert.equal(run(markPure('var yunuiPart = 2;\nvar A = make({ read: () => yunuiPart });\nA.displayName = "Alpha";'), "A").read(), 2);
});

"use client";
// src/content/remark-code-meta.ts
var MAX_META_LENGTH = 1024;
var MAX_FILENAME_LENGTH = 128;
var MAX_HIGHLIGHT_RANGES = 32;
var filenameClassPattern = /^filename-[A-Za-z0-9._~%\-]{1,1152}$/;
var languagePattern = /^[A-Za-z0-9_+-]{1,32}$/;
var highlightPattern = /^\{((?:\d{1,16}(?:-\d{1,16})?)(?:,\d{1,16}(?:-\d{1,16})?)*)\}$/;
var controlCharacterPattern = /[\u0000-\u001f\u007f]/;
function tokenizeMeta(meta) {
  if (meta.length > MAX_META_LENGTH) return [];
  const tokens = [];
  let token = "";
  let quote;
  let tokenStarted = false;
  const finishToken = () => {
    if (tokenStarted) tokens.push(token);
    token = "";
    tokenStarted = false;
  };
  for (let index = 0; index < meta.length; index += 1) {
    const character = meta[index];
    if (quote) {
      if (character === "\\" && index + 1 < meta.length) {
        const next = meta[index + 1];
        if (next === quote || next === "\\") {
          token += next;
          index += 1;
        } else {
          token += character;
        }
      } else if (character === quote) {
        quote = void 0;
      } else {
        token += character;
      }
      tokenStarted = true;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      tokenStarted = true;
    } else if (/\s/.test(character)) {
      finishToken();
    } else {
      token += character;
      tokenStarted = true;
    }
  }
  if (!quote) finishToken();
  return tokens;
}
function isHighlightRange(value) {
  const match = highlightPattern.exec(value);
  return Boolean(match && match[1].split(",").length <= MAX_HIGHLIGHT_RANGES);
}
function encodeFilename(value) {
  if (!value || value.length > MAX_FILENAME_LENGTH || controlCharacterPattern.test(value)) return void 0;
  try {
    const encoded = encodeURIComponent(value).replace(
      /[!'()*]/g,
      (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`
    );
    return encoded.length <= MAX_FILENAME_LENGTH * 9 ? encoded : void 0;
  } catch {
    return void 0;
  }
}
function decodeCodeFilenameClass(value) {
  if (!filenameClassPattern.test(value)) return void 0;
  try {
    const filename = decodeURIComponent(value.slice("filename-".length));
    if (!filename || filename.length > MAX_FILENAME_LENGTH || controlCharacterPattern.test(filename)) return void 0;
    return filename;
  } catch {
    return void 0;
  }
}
function parseFenceOptions(meta) {
  const options = { showLineNumbers: false };
  for (const token of tokenizeMeta(meta)) {
    if (token === "showLineNumbers") {
      options.showLineNumbers = true;
    } else if (!options.highlightRange && isHighlightRange(token)) {
      options.highlightRange = token;
    } else if (!options.filename && token.startsWith("filename=")) {
      const encoded = encodeFilename(token.slice("filename=".length));
      if (encoded) options.filename = encoded;
    }
  }
  return options;
}
function visit(node, callback) {
  callback(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) visit(child, callback);
  }
}
function remarkCodeMeta() {
  return (tree) => {
    visit(tree, (node) => {
      if (node.type !== "code" || typeof node.meta !== "string") return;
      const options = parseFenceOptions(node.meta);
      if (!options.showLineNumbers && !options.highlightRange && !options.filename) return;
      const className = [];
      if (typeof node.lang === "string") {
        const language = node.lang.trim().split(/\s+/)[0];
        if (languagePattern.test(language)) className.push(`language-${language}`);
      }
      if (options.showLineNumbers) className.push("showLineNumbers");
      if (options.highlightRange) className.push(options.highlightRange);
      if (options.filename) className.push(`filename-${options.filename}`);
      const existing = node.data && typeof node.data === "object" ? node.data : {};
      node.data = {
        ...existing,
        hProperties: { className }
      };
    });
  };
}

export { decodeCodeFilenameClass, remarkCodeMeta };
//# sourceMappingURL=chunk-J23FANCS.js.map
//# sourceMappingURL=chunk-J23FANCS.js.map
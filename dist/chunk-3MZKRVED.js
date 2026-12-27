"use client";
// src/lib/download.ts
function fileName(title, extension, fallback = "download") {
  const name = title.replace(/[\u0000-\u001f\u007f\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().replace(/^\.+/, "").slice(0, 80).trim();
  return `${name || fallback}.${extension}`;
}
function downloadText(text, name, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export { downloadText, fileName };
//# sourceMappingURL=chunk-3MZKRVED.js.map
//# sourceMappingURL=chunk-3MZKRVED.js.map
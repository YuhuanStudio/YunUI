// Text handed to the reader as a file. Not exported from the package.

/** A name a file system takes: no separators or reserved signs, not endless; words of any script stay. */
export function fileName(title: string, extension: string, fallback = "download") {
  const name = title.replace(/[\u0000-\u001f\u007f\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().replace(/^\.+/, "").slice(0, 80).trim();
  return `${name || fallback}.${extension}`;
}

export function downloadText(text: string, name: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

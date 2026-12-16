// Minimal Node surface for tests that read a source file (the library does not
// depend on @types/node). Ambient: this file has no imports or exports.
declare module "node:fs" {
  export function readFileSync(path: string, encoding: "utf8"): string;
}
declare module "node:path" {
  export function resolve(...parts: string[]): string;
}
declare const process: { cwd(): string };

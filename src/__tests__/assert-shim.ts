import { expect } from "vitest";

/** The three `node:assert` calls the motion-core tests use, on vitest's `expect` (no Node types needed). */
const assert = {
  equal: (actual: unknown, expected: unknown, message?: string) => expect(actual, message).toBe(expected),
  deepEqual: (actual: unknown, expected: unknown, message?: string) => expect(actual, message).toEqual(expected),
  ok: (value: unknown, message?: string) => expect(value, message).toBeTruthy(),
};
export default assert;

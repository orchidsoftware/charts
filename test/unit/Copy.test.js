import { describe, expect, it } from "vitest";

import { cleanInput } from "../../src/support/data/Copy.js";

const formatter = () => "formatted";

describe("declarative input cleanup", () => {
  it("clones dates without mutating the original value", () => {
    const source = new Date("2026-01-02T03:04:05Z");
    const cleaned = cleanInput(source);

    expect(cleaned).not.toBe(source);
    expect(cleaned.toISOString()).toBe(source.toISOString());
    cleaned.setUTCFullYear(2030);
    expect(source.getUTCFullYear()).toBe(2026);
  });

  it("recursively omits nullish records while preserving falsy values", () => {
    const cleaned = cleanInput({
      zero: 0,
      empty: "",
      disabled: false,
      missing: NaN,
      nulled: null,
      undefinedValue: undefined,
      nested: { kept: 1, removed: null },
    });

    expect(cleaned).toEqual({
      zero: 0,
      empty: "",
      disabled: false,
      missing: NaN,
      nested: { kept: 1 },
    });
    expect(Object.hasOwn(cleaned, "nulled")).toBe(false);
    expect(Object.hasOwn(cleaned, "undefinedValue")).toBe(false);
  });

  it("preserves array slots and cleans nested records", () => {
    const cleaned = cleanInput([null, undefined, { kept: true, removed: null }, [1, null]]);

    expect(cleaned).toEqual([null, undefined, { kept: true }, [1, null]]);
  });

  it("returns primitives and functions by reference", () => {
    expect(cleanInput(null)).toBeNull();
    expect(cleanInput("text")).toBe("text");
    expect(cleanInput(42)).toBe(42);
    expect(cleanInput(formatter)).toBe(formatter);
  });
});

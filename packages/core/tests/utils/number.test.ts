import { describe, expect, it } from "vitest";
import { toDecimal, toInt, toText } from "../../src/utils/number";

describe("toDecimal", () => {
  it("parses a dot-decimal string", () => {
    expect(toDecimal("18.50")).toBe(18.5);
  });

  it("parses a comma-decimal string", () => {
    expect(toDecimal("18,50")).toBe(18.5);
  });

  it("returns undefined for empty string", () => {
    expect(toDecimal("")).toBeUndefined();
  });

  it("returns undefined for undefined/null", () => {
    expect(toDecimal(undefined)).toBeUndefined();
    expect(toDecimal(null)).toBeUndefined();
  });

  it("returns undefined for non-numeric text", () => {
    expect(toDecimal("abc")).toBeUndefined();
  });

  it("passes through a finite number", () => {
    expect(toDecimal(42)).toBe(42);
  });
});

describe("toInt", () => {
  it("truncates a decimal value", () => {
    expect(toInt("10.9")).toBe(10);
  });
});

describe("toText", () => {
  it("trims whitespace", () => {
    expect(toText("  hello  ")).toBe("hello");
  });

  it("returns undefined for blank string", () => {
    expect(toText("   ")).toBeUndefined();
  });
});

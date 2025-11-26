import { describe, it, expect } from "vitest";
import { sum } from "./buggy";

describe("sum", () => {
  it("sums a basic array", () => {
    expect(sum([1, 2, 3])).toBe(6);
  });

  it("handles empty array", () => {
    expect(sum([])).toBe(0);
  });
});


import { describe, expect, it } from "vitest";
import { containsCrisisKeyword } from "./useCrisisCheck";

describe("containsCrisisKeyword", () => {
  it("detects high-risk wording even with spaces", () => {
    expect(containsCrisisKeyword("最近真的 不 想 活 了")).toBe(true);
  });

  it("does not flag ordinary difficult feelings", () => {
    expect(containsCrisisKeyword("今天工作很累，想早点睡一觉。")).toBe(false);
  });

  it("ignores empty input", () => {
    expect(containsCrisisKeyword("   ")).toBe(false);
  });
});

import { describe, it, expect } from "vitest";
import { getLang, t } from "./i18n";

describe("getLang", () => {
  it("returns zh when lang=zh", () => {
    const params = new URLSearchParams("lang=zh");
    expect(getLang(params)).toBe("zh");
  });
  it("returns en by default", () => {
    expect(getLang()).toBe("en");
  });
  it("returns en for unsupported language", () => {
    const params = new URLSearchParams("lang=fr");
    expect(getLang(params)).toBe("en");
  });
});

describe("t", () => {
  it("returns Chinese text for zh", () => {
    expect(t("home.title", "zh")).toBe("将想象变成画面");
  });
  it("returns English text for en", () => {
    expect(t("home.title", "en")).toBe("Turn Imagination into Images");
  });
  it("falls back to key for missing entry", () => {
    // @ts-expect-error testing fallback
    expect(t("nonexistent", "zh")).toBe("nonexistent");
  });
});

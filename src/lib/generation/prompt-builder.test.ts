import { describe, it, expect } from "vitest";
import { buildPrompt } from "./prompt-builder";
import type { GenerateRequest } from "./schema";

const baseInput: GenerateRequest = {
  image_type: "插画",
  ratio: "1:1",
  style: "极简主义",
  scene: "户外自然",
  whitespace: "少量留白",
  subject: "一只戴眼镜的橘猫在看书",
  extra_requirements: "",
};

describe("buildPrompt", () => {
  it("generates stable English prompt from structured options", () => {
    const result = buildPrompt(baseInput);
    expect(result).toContain("Illustration style");
    expect(result).toContain("minimalist aesthetic");
    expect(result).toContain("outdoor nature setting");
    expect(result).toContain("subtle negative space");
    expect(result).toContain("一只戴眼镜的橘猫在看书");
  });

  it("skips extra_requirements section when empty", () => {
    const result = buildPrompt({ ...baseInput, extra_requirements: "" });
    expect(result).not.toContain("Additional requirements");
  });

  it("includes extra_requirements when provided", () => {
    const result = buildPrompt({
      ...baseInput,
      extra_requirements: "warm lighting, 4K quality",
    });
    expect(result).toContain("warm lighting, 4K quality");
  });

  it("strips control characters from subject", () => {
    const result = buildPrompt({
      ...baseInput,
      subject: "一只猫\r\n\t在睡觉",
    });
    expect(result).not.toContain("\r");
    expect(result).not.toContain("\n");
    expect(result).not.toContain("\t");
    expect(result).toContain("一只猫 在睡觉");
  });

  it("collapses multiple whitespace into single space", () => {
    const result = buildPrompt({
      ...baseInput,
      subject: "一只   猫      在睡觉",
    });
    expect(result).toContain("一只 猫 在睡觉");
  });

  it("handles all image types", () => {
    const types = ["写实摄影", "3D渲染", "国风", "古风", "赛博国风"] as const;
    for (const t of types) {
      const result = buildPrompt({ ...baseInput, image_type: t });
      expect(result.length).toBeGreaterThan(0);
    }
  });
});

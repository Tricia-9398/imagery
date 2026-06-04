import { z } from "zod";
import { IMAGE_TYPES, RATIOS, STYLES, SCENES, WHITESPACES } from "./options";

export const generateRequestSchema = z.object({
  image_type: z.enum(IMAGE_TYPES),
  ratio: z.enum(RATIOS as [string, ...string[]]),
  style: z.enum(STYLES),
  scene: z.enum(SCENES),
  whitespace: z.enum(WHITESPACES),
  subject: z.string().min(1, "主体描述不能为空").max(500),
  extra_requirements: z.string().max(300).optional().default(""),
});

export type GenerateRequest = z.infer<typeof generateRequestSchema>;

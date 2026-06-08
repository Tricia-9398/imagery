import type { GenerateRequest } from "./schema";

const IMAGE_TYPE_EN: Record<string, string> = {
  "写实摄影": "Realistic photography",
  "插画": "Illustration",
  "3D渲染": "3D render",
  "二次元/动漫": "Anime",
  "油画": "Oil painting",
  "素描/线稿": "Sketch / line art",
  "像素艺术": "Pixel art",
  "国风": "Chinese traditional style",
  "古风": "Classical Chinese style",
  "新中式": "Modern Chinese style",
  "水墨画": "Ink wash painting",
  "水彩画": "Watercolor painting",
  "扁平矢量": "Flat vector",
  "赛博国风": "Cyberpunk Chinese fusion",
  "微距摄影": "Macro photography",
};

const STYLE_EN: Record<string, string> = {
  "电影感": "cinematic",
  "极简主义": "minimalist",
  "复古胶片": "vintage film",
  "赛博朋克": "cyberpunk",
  "日系清新": "Japanese fresh and clean",
  "暗黑高级": "dark and luxurious",
  "梦幻柔光": "dreamy soft light",
  "写实自然": "realistic and natural",
};

const SCENE_EN: Record<string, string> = {
  "室内温馨": "cozy indoor",
  "户外自然": "outdoor nature",
  "城市街景": "city street",
  "专业影棚": "professional studio",
  "科幻未来": "sci-fi futuristic",
  "梦幻虚空": "dreamlike void",
  "复古年代": "vintage era",
  "海边沙滩": "seaside beach",
};

const WHITESPACE_EN: Record<string, string> = {
  "无留白": "full composition, no negative space",
  "少量留白": "subtle negative space",
  "大量留白": "generous negative space, minimalist composition",
  "纯白背景": "pure white background",
  "纯黑背景": "pure black background",
  "渐变背景": "gradient background",
  "透明PNG": "transparent background, PNG format",
};

function sanitize(text: string): string {
  return text
    .replace(/[\x00-\x1f\x7f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildPrompt(input: GenerateRequest): string {
  const typeEn = IMAGE_TYPE_EN[input.image_type] ?? input.image_type;
  const styleEn = STYLE_EN[input.style] ?? input.style;
  const sceneEn = SCENE_EN[input.scene] ?? input.scene;
  const whitespaceEn = WHITESPACE_EN[input.whitespace] ?? input.whitespace;

  const subject = sanitize(input.subject);
  const extra = sanitize(input.extra_requirements ?? "");

  let prompt = `${typeEn} style, ${subject}, ${styleEn} aesthetic, ${sceneEn} setting, ${whitespaceEn}`;

  if (extra.length > 0) {
    prompt += `, ${extra}`;
  }

  return prompt;
}

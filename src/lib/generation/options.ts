/** 图片类型 */
export const IMAGE_TYPES = [
  "写实摄影",
  "插画",
  "3D渲染",
  "二次元/动漫",
  "油画",
  "素描/线稿",
  "像素艺术",
  "国风",
  "古风",
  "新中式",
  "水墨画",
  "水彩画",
  "扁平矢量",
  "赛博国风",
  "微距摄影",
] as const;

/** 图片比例 → 像素尺寸映射 */
export const RATIO_SIZE_MAP: Record<string, string> = {
  "1:1": "1024x1024",
  "4:3": "1536x1024",
  "3:4": "1024x1536",
  "16:9": "1792x1024",
  "9:16": "1024x1792",
  "2.35:1": "2048x872",
};

export const RATIOS = Object.keys(RATIO_SIZE_MAP) as string[];

/** 风格 */
export const STYLES = [
  "电影感",
  "极简主义",
  "复古胶片",
  "赛博朋克",
  "日系清新",
  "暗黑高级",
  "梦幻柔光",
  "写实自然",
] as const;

/** 场景 */
export const SCENES = [
  "室内温馨",
  "户外自然",
  "城市街景",
  "专业影棚",
  "科幻未来",
  "梦幻虚空",
  "复古年代",
  "海边沙滩",
] as const;

/** 留白要求 */
export const WHITESPACES = [
  "无留白",
  "少量留白",
  "大量留白",
  "纯白背景",
  "纯黑背景",
  "渐变背景",
  "透明PNG",
] as const;

/** 选项分类 */
export const OPTION_GROUPS = [
  { key: "image_type" as const, label: "图片类型", options: IMAGE_TYPES },
  { key: "ratio" as const, label: "图片比例", options: RATIOS },
  { key: "style" as const, label: "风格", options: STYLES },
  { key: "scene" as const, label: "场景", options: SCENES },
  { key: "whitespace" as const, label: "留白要求", options: WHITESPACES },
];

export type ImageType = (typeof IMAGE_TYPES)[number];
export type Ratio = (typeof RATIOS)[number];
export type Style = (typeof STYLES)[number];
export type Scene = (typeof SCENES)[number];
export type Whitespace = (typeof WHITESPACES)[number];

export interface GenerationOptions {
  image_type: ImageType;
  ratio: Ratio;
  style: Style;
  scene: Scene;
  whitespace: Whitespace;
}

export type ImageGenSize = "1024x1024" | "1024x1536" | "1536x1024";
export type ImageGenRatio = "1:1" | "2:3" | "3:2";
export type ImageGenStyleId =
  | "none"
  | "photo"
  | "cinematic"
  | "minimal"
  | "illustration"
  | "3d";

export interface ImageSizePreset {
  ratio: ImageGenRatio;
  size: ImageGenSize;
  label: string;
  hint: string;
}

export interface ImageStylePreset {
  id: ImageGenStyleId;
  label: string;
  directive: string;
}

export const IMAGE_SIZE_PRESETS: ImageSizePreset[] = [
  {
    ratio: "1:1",
    size: "1024x1024",
    label: "Vuông (1:1)",
    hint: "Avatar, mạng xã hội",
  },
  {
    ratio: "2:3",
    size: "1024x1536",
    label: "Dọc (2:3)",
    hint: "Poster, Story, điện thoại",
  },
  {
    ratio: "3:2",
    size: "1536x1024",
    label: "Ngang (3:2)",
    hint: "Slide, Banner, ảnh bìa",
  },
];

export const IMAGE_STYLE_PRESETS: ImageStylePreset[] = [
  {
    id: "none",
    label: "Tự nhiên",
    directive: "",
  },
  {
    id: "photo",
    label: "Nhiếp ảnh",
    directive:
      "Authentic high-resolution DSLR photography, natural lighting, crisp lens focus, realistic textures and depth of field.",
  },
  {
    id: "cinematic",
    label: "Điện ảnh",
    directive:
      "Cinematic film still, dramatic atmospheric lighting, rich color grading, shallow depth of field, editorial composition.",
  },
  {
    id: "minimal",
    label: "Tối giản",
    directive:
      "Clean minimalist studio aesthetic, uncluttered composition, soft diffused lighting, refined modern proportions.",
  },
  {
    id: "illustration",
    label: "Minh họa",
    directive:
      "Refined digital editorial illustration with harmonious colors, clean brushwork, and expressive artistic detail.",
  },
  {
    id: "3d",
    label: "3D Render",
    directive:
      "High-end 3D octane studio render, smooth realistic materials, soft global illumination, crisp geometric detail.",
  },
];

export const SAMPLE_PROMPTS: string[] = [
  "Một tách cà phê espresso đặt trên bàn đá cẩm thạch trắng, ánh nắng sáng chiếu xiên nhẹ, phong cách tối giản",
  "Phong cảnh núi rừng Đà Lạt trong sương sớm bình minh, ánh sáng vàng ấm dịu nhẹ, chụp bằng máy ảnh full-frame",
  "Không gian làm việc hiện đại tối giản đen trắng với laptop, đèn bàn kiến trúc và cửa sổ nhìn ra thành phố",
];

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildImageGenXmlPrompt(options: {
  prompt: string;
  styleId: ImageGenStyleId;
  ratio: ImageGenRatio;
  size: ImageGenSize;
  negativePrompt?: string;
}): string {
  const style =
    IMAGE_STYLE_PRESETS.find((s) => s.id === options.styleId) ??
    IMAGE_STYLE_PRESETS[0];
  const negative = (options.negativePrompt ?? "").trim();

  const lines = [
    `<image_generation_task>`,
    `  <subject_prompt priority="critical">${escapeXml(options.prompt.trim())}</subject_prompt>`,
    `  <format aspect_ratio="${options.ratio}" output_size="${options.size}" />`,
  ];

  if (style.directive) {
    lines.push(
      `  <style id="${style.id}">`,
      `    <directive>${style.directive}</directive>`,
      `  </style>`
    );
  }

  if (negative) {
    lines.push(`  <avoid>${escapeXml(negative)}</avoid>`);
  }

  lines.push(
    `  <quality>`,
    `    <rule>High resolution, clean composition, no unintended watermarks, no garbled text unless explicitly requested.</rule>`,
    `  </quality>`,
    `</image_generation_task>`
  );

  return lines.join("\n");
}

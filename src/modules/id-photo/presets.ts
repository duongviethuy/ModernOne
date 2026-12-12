export interface IdBackgroundPreset {
  id: string;
  name: string;
  full: string;
  css: string;
  hex: string;
  prompt: string;
}

export interface IdOutfitPreset {
  id: string;
  name: string;
  description: string;
  prompt: string;
}

export interface IdTogglePreset {
  id: string;
  title: string;
  defaultOn: boolean;
  xmlTag: string;
  xmlText: string;
}

export interface IdRatioPreset {
  ratio: "2:3" | "1:1";
  size: "1024x1536" | "1024x1024";
  title: string;
  subtitle: string;
}

export const ID_RATIOS: IdRatioPreset[] = [
  {
    ratio: "2:3",
    size: "1024x1536",
    title: "Ảnh thẻ dọc (2:3)",
    subtitle: "3x4, 4x6, Hộ chiếu, CCCD",
  },
  {
    ratio: "1:1",
    size: "1024x1024",
    title: "Ảnh vuông (1:1)",
    subtitle: "Visa Mỹ (5x5), Hồ sơ online",
  },
];

export const ID_BACKGROUNDS: IdBackgroundPreset[] = [
  {
    id: "white",
    name: "Trắng",
    full: "Trắng chuẩn (Hộ chiếu, CCCD, Visa)",
    css: "#FFFFFF",
    hex: "#FFFFFF",
    prompt:
      "Solid, uniform pure studio white background (#FFFFFF) suitable for passport, national ID, and international visa photos. Completely clean with zero shadows, gradients, or texture.",
  },
  {
    id: "vietnam-blue",
    name: "Xanh đậm",
    full: "Xanh dương đậm (Ảnh thẻ VN 3x4, 4x6)",
    css: "#1D63D8",
    hex: "#1D63D8",
    prompt:
      "Solid, even classic royal blue ID photo background (#1D63D8), standard for Vietnamese 3x4 and 4x6 ID photos. Clean, uniform color with natural separation behind the subject.",
  },
  {
    id: "sky-blue",
    name: "Xanh nhạt",
    full: "Xanh da trời (Hàn Quốc, Nhật, CV)",
    css: "#5AA9FA",
    hex: "#5AA9FA",
    prompt:
      "Clean, bright soft sky-blue studio background (#5AA9FA), popular for modern Asian ID photos, student cards, and resumes. Evenly lit with no harsh shadows.",
  },
  {
    id: "studio-blue-grad",
    name: "Gradient",
    full: "Xanh gradient studio chuyên nghiệp",
    css: "radial-gradient(circle at 50% 35%, #93C5FD 0%, #2563EB 70%, #1E3A8A 100%)",
    hex: "#2563EB",
    prompt:
      "Professional studio blue backdrop with a very subtle, smooth radial brightening behind the head (#60A5FA center softly blending to #1E40AF edges), creating depth while staying formal.",
  },
  {
    id: "light-gray",
    name: "Xám nhạt",
    full: "Xám nhạt (Visa Châu Âu, CV)",
    css: "#E5E7EB",
    hex: "#E5E7EB",
    prompt:
      "Solid, even light neutral studio gray background (#E5E7EB), compliant with European/Schengen visa standards and modern corporate resumes. Clean and shadow-free.",
  },
  {
    id: "dark-gray",
    name: "Xám đậm",
    full: "Xám studio đậm (Profile, Doanh nhân)",
    css: "radial-gradient(circle at 50% 35%, #94A3B8 0%, #475569 70%, #334155 100%)",
    hex: "#475569",
    prompt:
      "Refined medium-dark neutral studio gray backdrop (#475569 with subtle soft center glow), ideal for executive profiles, LinkedIn avatars, and formal business portraits.",
  },
  {
    id: "red-id",
    name: "Đỏ",
    full: "Đỏ chuẩn (Hồ sơ đặc thù / TQ)",
    css: "#D92D20",
    hex: "#D92D20",
    prompt:
      "Solid, uniform crimson red official ID photo background (#D92D20), clean and evenly lit without shadows or color spill onto the person's hair or skin.",
  },
  {
    id: "keep",
    name: "Nền gốc",
    full: "Giữ nguyên nền gốc (chỉ làm sạch nhẹ)",
    css: "conic-gradient(#e4e4e7 0 25%, #fafafa 0 50%, #e4e4e7 0 75%, #fafafa 0) 50% / 8px 8px",
    hex: "original",
    prompt:
      "Keep the original background from the uploaded photo, only gently cleaning up distractions and balancing lighting.",
  },
];

export const ID_OUTFITS: IdOutfitPreset[] = [
  {
    id: "keep",
    name: "Giữ nguyên",
    description: "Trang phục gốc",
    prompt: "",
  },
  {
    id: "white-shirt",
    name: "Áo sơ mi trắng",
    description: "Cổ bẻ lịch sự",
    prompt:
      "Replace upper-body clothing with a clean, crisp, well-fitted formal white collared button-up dress shirt, neatly ironed and symmetrical at the collar. Keep the original neck, shoulders, and posture natural.",
  },
  {
    id: "black-blazer",
    name: "Áo vest đen",
    description: "Công sở / Doanh nhân",
    prompt:
      "Dress the subject in a tailored formal black business blazer worn neatly over a crisp white collared shirt, with natural shoulder fit, realistic fabric texture, and symmetrical lapels.",
  },
  {
    id: "ao-dai",
    name: "Áo dài truyền thống",
    description: "Thanh lịch / Tốt nghiệp",
    prompt:
      "Dress the subject in an elegant, formal traditional Vietnamese Ao Dai (crisp white or soft ivory silk fabric, neat traditional high mandarin collar, smooth tailored fit on the shoulders and chest) suitable for official Vietnamese ID, graduation, or portrait photos. Keep the neck, shoulders, and posture completely natural.",
  },
];

export const ID_TOGGLES: IdTogglePreset[] = [
  {
    id: "skin_smooth",
    title: "Làm mịn da",
    defaultOn: true,
    xmlTag: "skin_smoothing",
    xmlText:
      "Subtle natural skin smoothing: soften rough patches and shine while strictly preserving real skin texture and pores. Never make the skin look plastic.",
  },
  {
    id: "skin_whiten",
    title: "Làm trắng sáng da",
    defaultOn: false,
    xmlTag: "skin_brightening",
    xmlText:
      "Gently brighten and whiten the skin tone across face and neck for a fresh, luminous studio look while maintaining natural realism and avoiding overexposure.",
  },
  {
    id: "blemish_remove",
    title: "Xóa mụn & vết thâm",
    defaultOn: true,
    xmlTag: "blemish_removal",
    xmlText:
      "Cleanly remove temporary acne, pimples, redness, and minor dark spots while keeping permanent identifying features and realistic skin texture.",
  },
  {
    id: "dark_circles",
    title: "Xóa quầng thâm mắt",
    defaultOn: false,
    xmlTag: "under_eye_retouch",
    xmlText:
      "Gently brighten under-eye dark circles and soften tired eye bags so the eyes look rested and clear, without changing the natural eye shape.",
  },
  {
    id: "hair_neat",
    title: "Chỉnh tóc gọn gàng",
    defaultOn: false,
    xmlTag: "hair_grooming",
    xmlText:
      "Neatly tidy stray flyaway hairs and smooth messy edges around the head while strictly preserving the person's original hairstyle, natural hairline, and ears.",
  },
  {
    id: "glasses_glare",
    title: "Xóa chói tròng kính",
    defaultOn: false,
    xmlTag: "glasses_glare_removal",
    xmlText:
      "If the subject wears glasses, remove lens glare and light reflections so both eyes are clearly visible while keeping the exact glasses frame intact.",
  },
];

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildIdPhotoXmlPrompt(options: {
  bgId: string;
  outfitId: string;
  ratio: "2:3" | "1:1";
  size: "1024x1536" | "1024x1024";
  toggles: Record<string, boolean>;
  extra?: string;
}): string {
  const bg =
    ID_BACKGROUNDS.find((b) => b.id === options.bgId) ?? ID_BACKGROUNDS[2];
  const outfit =
    ID_OUTFITS.find((o) => o.id === options.outfitId) ?? ID_OUTFITS[0];
  const isPortrait = options.ratio === "2:3";
  const headScale = isPortrait ? "55% to 62%" : "50% to 58%";
  const headroom = isPortrait ? "10% to 12%" : "10% to 13%";
  const eyeLevel = isPortrait
    ? "40% to 44% down from the top edge"
    : "42% to 46% down from the top edge";
  const chestCrop = isPortrait
    ? "Crop cleanly at upper-to-mid chest level, showing both shoulders symmetrically with balanced left/right margins."
    : "Crop cleanly just below the collarbone/upper chest, showing both shoulders evenly inside the square frame.";

  const adjustmentLines: string[] = [];
  for (const t of ID_TOGGLES) {
    if (options.toggles[t.id]) {
      adjustmentLines.push(`    <${t.xmlTag}>${t.xmlText}</${t.xmlTag}>`);
    }
  }

  const extra = (options.extra ?? "").trim();

  const lines = [
    `<portrait_task>`,
    `  <role>Professional ID photo studio retoucher and compositor</role>`,
    `  <identity_preservation priority="critical">`,
    `    <rule>Strictly preserve the exact facial identity, bone structure, eyes, eyebrows, nose, lips, ears, jawline, age, and natural expression of the person in the uploaded photo.</rule>`,
    `    <rule>Never morph facial features or turn the subject into a different person.</rule>`,
    `  </identity_preservation>`,
    `  <default_studio_lighting priority="always_on">`,
    `    <rule>Apply soft, balanced, even front studio lighting to remove harsh shadows on the face, correct white balance and exposure, and ensure crisp, natural focus.</rule>`,
    `  </default_studio_lighting>`,
    `  <composition aspect_ratio="${options.ratio}" output_size="${options.size}" priority="critical">`,
    `    <pose>Subject strictly centered horizontally, facing straight forward at camera eye level, upright head with no tilt, symmetrical shoulders.</pose>`,
    `    <head_scale>The full head height (from bottom of chin to top of hair) MUST occupy ${headScale} of the total image height.</head_scale>`,
    `    <vertical_alignment>Leave strictly ${headroom} of clean empty background headroom above the very top of the hair. Do NOT shift the subject too high (never crop the hair) and do NOT shift the subject too low (no excessive empty space above the head).</vertical_alignment>`,
    `    <eye_line>Position both eyes level horizontally at approximately ${eyeLevel}.</eye_line>`,
    `    <framing>${chestCrop}</framing>`,
    `  </composition>`,
    `  <background id="${bg.id}" hex="${bg.hex}">`,
    `    <description>${bg.prompt}</description>`,
    `  </background>`,
  ];

  if (outfit.prompt) {
    lines.push(
      `  <outfit type="${outfit.id}">`,
      `    <description>${outfit.prompt}</description>`,
      `  </outfit>`
    );
  }

  if (adjustmentLines.length > 0) {
    lines.push(`  <adjustments>`);
    lines.push(...adjustmentLines);
    lines.push(`  </adjustments>`);
  }

  if (extra) {
    lines.push(
      `  <additional_user_request>${escapeXml(extra)}</additional_user_request>`
    );
  }

  lines.push(
    `  <constraints>`,
    `    <rule>Output must look like an authentic, high-resolution DSLR studio photograph with natural skin texture.</rule>`,
    `    <rule>No text, watermarks, borders, frames, or unrequested accessories.</rule>`,
    `  </constraints>`,
    `</portrait_task>`
  );

  return lines.join("\n");
}

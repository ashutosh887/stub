import { readFile } from "node:fs/promises";
import { join } from "node:path";

const dir = join(process.cwd(), "assets/fonts");

const [regular, semibold] = await Promise.all([
  readFile(join(dir, "IBMPlexSans-Regular.ttf")),
  readFile(join(dir, "IBMPlexSans-SemiBold.ttf")),
]);

export const OG_FONT_FAMILY = "IBM Plex Sans";

export const OG_FONTS = [
  { name: OG_FONT_FAMILY, data: regular, weight: 400 as const, style: "normal" as const },
  { name: OG_FONT_FAMILY, data: semibold, weight: 600 as const, style: "normal" as const },
];

import "server-only";

import sharp, { type OverlayOptions } from "sharp";

const BRAND_BLUE = "#004399";
const BRAND_GREEN = "#00A972";

export async function applyBrandOverlay(
  imageBuffer: Buffer,
  logoBuffer?: Buffer | null,
): Promise<Buffer> {
  const image = sharp(imageBuffer);
  const meta = await image.metadata();
  const width = meta.width ?? 1024;
  const height = meta.height ?? 1024;

  const barHeight = Math.round(height * 0.09);
  const accentHeight = Math.max(4, Math.round(barHeight * 0.1));

  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="${height - barHeight}" width="${width}" height="${accentHeight}" fill="${BRAND_GREEN}" />
      <rect x="0" y="${height - barHeight + accentHeight}" width="${width}" height="${barHeight - accentHeight}" fill="${BRAND_BLUE}" fill-opacity="0.93" />
    </svg>
  `.trim();

  const composites: OverlayOptions[] = [{ input: Buffer.from(svg), top: 0, left: 0 }];

  if (logoBuffer) {
    const logoSize = Math.round(barHeight * 0.68);
    const margin = Math.round((barHeight - logoSize) / 2) + accentHeight;
    try {
      const resizedLogo = await sharp(logoBuffer)
        .resize(logoSize, logoSize, {
          fit: "contain",
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .png()
        .toBuffer();
      composites.push({
        input: resizedLogo,
        top: height - barHeight + margin,
        left: margin,
      });
    } catch {
      // logo inválida/corrompida — segue sem o overlay do logo
    }
  }

  return image.composite(composites).png().toBuffer();
}

export { INSTAGRAM_FORMATS, type InstagramFormat } from "@/lib/instagram-formats";

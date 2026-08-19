import { INSTAGRAM_FORMATS, type InstagramFormat } from "@/lib/instagram-formats";

export type CropPixels = { x: number; y: number; width: number; height: number };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Não foi possível carregar a imagem."));
    img.src = src;
  });
}

export async function composeFinalImage(params: {
  imageSrc: string;
  cropPixels: CropPixels;
  format: InstagramFormat;
  overlayText: string;
}): Promise<Blob> {
  const { imageSrc, cropPixels, format, overlayText } = params;
  const { width, height } = INSTAGRAM_FORMATS[format];

  const image = await loadImage(imageSrc);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas não suportado neste navegador.");

  ctx.drawImage(
    image,
    cropPixels.x,
    cropPixels.y,
    cropPixels.width,
    cropPixels.height,
    0,
    0,
    width,
    height,
  );

  const barHeight = Math.round(height * 0.12);
  const accentHeight = Math.max(4, Math.round(barHeight * 0.1));

  ctx.fillStyle = "#00A972";
  ctx.fillRect(0, height - barHeight, width, accentHeight);

  ctx.fillStyle = "rgba(0, 67, 153, 0.93)";
  ctx.fillRect(0, height - barHeight + accentHeight, width, barHeight - accentHeight);

  if (overlayText.trim()) {
    const fontSize = Math.round(barHeight * 0.32);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${fontSize}px Arial, Helvetica, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const textY = height - barHeight + accentHeight + (barHeight - accentHeight) / 2;
    ctx.fillText(overlayText.trim(), width / 2, textY, width * 0.9);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar imagem final."))),
      "image/png",
      0.95,
    );
  });
}

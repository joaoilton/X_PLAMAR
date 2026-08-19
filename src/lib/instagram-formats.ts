export const INSTAGRAM_FORMATS = {
  square: { width: 1080, height: 1080, label: "Feed quadrado (1:1)" },
  story: { width: 1080, height: 1920, label: "Stories vertical (9:16)" },
} as const;

export type InstagramFormat = keyof typeof INSTAGRAM_FORMATS;

import { z } from "zod";

export const toneSchema = z.enum(["SERIO", "DESCONTRAIDO"]);

export const createPostSchema = z.object({
  theme: z.string().trim().min(3, "Descreva o tema em pelo menos 3 caracteres."),
  tone: toneSchema,
  scheduledDate: z.string().datetime().optional().nullable(),
  holidayId: z.string().optional().nullable(),
});

export const updatePostSchema = z.object({
  theme: z.string().trim().min(3).optional(),
  tone: toneSchema.optional(),
  caption: z.string().optional(),
  scheduledDate: z.string().datetime().optional().nullable(),
  finalImageUrl: z.string().url().optional().nullable(),
  status: z.enum(["DRAFT", "PENDING_APPROVAL", "APPROVED", "PUBLISHED"]).optional(),
});

export const generateCaptionSchema = z.object({
  theme: z.string().trim().min(3),
  tone: toneSchema,
  extraNotes: z.string().optional(),
});

export const manualCompetitorNoteSchema = z.object({
  competitor: z.enum(["NOVO_HORIZONTE", "MONTE_BELO"]),
  note: z.string().trim().min(3),
});

export const createHolidaySchema = z.object({
  name: z.string().trim().min(3, "Descreva o nome em pelo menos 3 caracteres."),
  month: z.number().int().min(1).max(12),
  day: z.number().int().min(1).max(31),
  description: z.string().trim().optional().nullable(),
});

export const updateHolidaySchema = createHolidaySchema.partial();

export const publishMetricsSchema = z.object({
  likes: z.coerce.number().int().min(0).optional().nullable(),
  comments: z.coerce.number().int().min(0).optional().nullable(),
  reach: z.coerce.number().int().min(0).optional().nullable(),
});

import { z } from 'zod';

const titleSchema = z
  .string()
  .trim()
  .min(1, 'Title is required.')
  .max(120, 'Title must be at most 120 characters long.');

const contentSchema = z
  .string()
  .max(100000, 'Content must be at most 100000 characters long.');

export const createNoteSchema = z.object({
  title: titleSchema,
  content: contentSchema.optional().default(''),
});

export const updateNoteSchema = z.object({
  title: titleSchema,
  content: contentSchema,
});

const importableNoteSchema = z.object({
  title: titleSchema,
  content: contentSchema.optional().default(''),
});

export const importNotesSchema = z.object({
  notes: z
    .array(importableNoteSchema)
    .min(1, 'The import file must contain at least one note.')
    .max(500, 'You can import at most 500 notes at a time.'),
});

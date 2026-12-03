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

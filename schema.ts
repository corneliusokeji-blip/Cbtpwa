import { z } from "zod";

// Data structures for the Question Set File
export const optionSchema = z.string();

export const questionSchema = z.object({
  id: z.string().or(z.number()).transform(val => String(val)),
  text: z.string(),
  options: z.array(optionSchema).min(2).max(5), // Flexibly allow 2-5 options, usually 4
  correctOption: z.number().int().min(0), // Index of the correct option
});

export const questionSetSchema = z.object({
  title: z.string(),
  durationMinutes: z.number().int().positive(),
  passingScore: z.number().min(0).max(100).optional().default(50),
  questions: z.array(questionSchema).min(1),
});

export type Question = z.infer<typeof questionSchema>;
export type QuestionSet = z.infer<typeof questionSetSchema>;

// For local storage state
export const testStateSchema = z.object({
  answers: z.record(z.string(), z.number()), // questionId -> selectedOptionIndex
  markedForReview: z.array(z.string()), // list of questionIds
  timeRemaining: z.number(), // seconds
  isComplete: z.boolean(),
  startedAt: z.string(), // ISO date
});

export type TestState = z.infer<typeof testStateSchema>;

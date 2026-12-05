import { z } from "zod";

export const editorialAwardSchema = z.object({
  watch_id: z.string().uuid("Select a valid watch."),
  badge_label: z
    .string()
    .trim()
    .min(2, "Badge label must be at least 2 characters.")
    .max(60, "Badge label must be 60 characters or fewer."),
  category: z
    .string()
    .trim()
    .max(120, "Category / note must be 120 characters or fewer.")
    .default(""),
  is_active: z.boolean().default(true),
});

export const watchReviewSchema = z.object({
  watch_id: z.string().uuid("Invalid watch selected."),
  rating: z
    .union([z.number(), z.string()])
    .transform((v) => Math.round(Number(v)))
    .refine(
      (n) => Number.isInteger(n) && n >= 1 && n <= 5,
      "Rating must be between 1 and 5 stars."
    ),
  title: z
    .string()
    .trim()
    .max(100, "Title must be 100 characters or fewer.")
    .default(""),
  body: z
    .string()
    .trim()
    .min(5, "Review must be at least 5 characters.")
    .max(1200, "Review must be 1200 characters or fewer."),
});

export const dailyPollConfigSchema = z
  .object({
    daily_poll_question: z
      .string()
      .trim()
      .min(5, "Poll question must be at least 5 characters.")
      .max(160, "Poll question must be 160 characters or fewer."),
    daily_poll_watch_a_id: z.string().uuid("Select Watch A."),
    daily_poll_watch_b_id: z.string().uuid("Select Watch B."),
  })
  .refine((d) => d.daily_poll_watch_a_id !== d.daily_poll_watch_b_id, {
    message: "Watch A and Watch B must be two different watches.",
    path: ["daily_poll_watch_b_id"],
  });

export const dailyVoteSchema = z.object({
  watch_id: z.string().uuid("Select a valid watch to vote."),
});

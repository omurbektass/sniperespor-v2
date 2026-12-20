import { z } from 'astro/zod';

const player = z.object({ name: z.string(), k: z.number(), d: z.number(), a: z.number() });

export const tournamentSchema = z.object({
  title: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string(),
  status: z.string(),
  game: z.string(),
  description: z.string(),
  cover: z.string().optional(),
  mvp: z
    .object({
      name: z.string(),
      image: z.string(),
      kills: z.number(),
      deaths: z.number(),
      acs: z.number().optional(),
    })
    .optional(),
  leaderboard: z
    .object({
      rule: z.string().optional(),
      entries: z.array(player.extend({ acs: z.number().optional() })),
    })
    .optional(),
  bracket: z
    .object({
      intro: z.string().optional(),
      groups: z.array(z.object({ name: z.string(), players: z.array(player) })),
      finalists: z.array(z.object({ name: z.string(), players: z.array(z.string()) })),
      final: z.object({
        name: z.string(),
        teams: z.array(z.object({ label: z.string(), players: z.array(player) })),
      }),
    })
    .optional(),
  finalStats: z
    .object({
      title: z.string(),
      teams: z.array(
        z.object({
          label: z.string(),
          players: z.array(
            player.extend({ firstBlood: z.number(), plants: z.number(), defuses: z.number() }),
          ),
        }),
      ),
    })
    .optional(),
  media: z
    .array(
      z.object({
        type: z.enum(['image', 'video']),
        src: z.string(),
        alt: z.string().optional(),
      }),
    )
    .default([]),
});

export type Tournament = z.infer<typeof tournamentSchema>;

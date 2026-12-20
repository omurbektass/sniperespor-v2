import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { tournamentSchema } from './lib/tournament-schema';

const turnuvalar = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/turnuvalar' }),
  schema: tournamentSchema,
});

export const collections = { turnuvalar };

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { EntrySchema } from './lib/schema.ts';

export { PhotoSchema, EntrySchema, type EntryData } from './lib/schema.ts';

const entries = defineCollection({
  loader: glob({ pattern: ['**/*.md', '**/_*.md'], base: './src/content/entries' }),
  schema: EntrySchema
});

export const collections = {
  entries
};

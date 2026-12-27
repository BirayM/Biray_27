import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { z } from 'astro/zod';
import { getChapterSlugs } from './chapters.ts';

const chapterSlugs = getChapterSlugs();
const ChapterEnum = z.enum(chapterSlugs as [string, ...string[]]);

export const IntentionSchema = z.object({
  id: z.preprocess(
    (val) => (typeof val === 'string' ? val.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : val),
    z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'L\'id doit être en kebab-case')
  ),
  chapter: ChapterEnum,
  text: z.string().min(10, 'Le texte doit comporter au moins 10 caractères').max(160, 'Le texte ne doit pas dépasser 160 caractères'),
  horizon: z.string().optional().default(''),
  order: z.number().int().default(1)
});

export type Intention = z.infer<typeof IntentionSchema>;

const FORBIDDEN_WORDS = ['j\'ai', 'atteint', 'réussi', 'obtenu', 'terminé'];

export const IntentionsListSchema = z.array(IntentionSchema).superRefine((intentions, ctx) => {
  const ids = new Set<string>();
  const countsByChapter: Record<string, number> = {};

  for (let i = 0; i < intentions.length; i++) {
    const item = intentions[i];

    if (ids.has(item.id)) {
      ctx.addIssue({
        code: 'custom',
        message: `ID d'intention dupliqué : "${item.id}" à l'index ${i}`,
        path: [i, 'id']
      });
    }
    ids.add(item.id);

    countsByChapter[item.chapter] = (countsByChapter[item.chapter] || 0) + 1;
    if (countsByChapter[item.chapter] > 5) {
      ctx.addIssue({
        code: 'custom',
        message: `Le chapitre "${item.chapter}" dépasse le maximum de 5 intentions autorisées`,
        path: [i, 'chapter']
      });
    }

    const lower = item.text.toLowerCase();
    for (const w of FORBIDDEN_WORDS) {
      if (lower.includes(w)) {
        console.warn(`[Avertissement Intention] L'intention "${item.id}" contient le mot "${w}". Rappel : une intention doit être formulée au futur ou à l'infinitif.`);
      }
    }
  }
});

let cachedAllIntentions: Intention[] | null = null;
let cachedProdIntentions: Intention[] | null = null;

/**
 * Charge toutes les intentions (y compris les exemples dev si présents).
 * Utilisé pour la validation de schéma des réalisations.
 */
export function getAllIntentions(): Intention[] {
  if (cachedAllIntentions) return cachedAllIntentions;

  const filePath = path.resolve(process.cwd(), 'src/data/intentions.yml');
  let data: unknown[] = [];

  if (fs.existsSync(filePath)) {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = parse(raw);
    if (Array.isArray(parsed)) {
      data = [...parsed];
    }
  }

  const samplePath = path.resolve(process.cwd(), 'src/data/intentions.sample.yml');
  if (fs.existsSync(samplePath)) {
    const sampleRaw = fs.readFileSync(samplePath, 'utf-8');
    const sampleParsed = parse(sampleRaw);
    if (Array.isArray(sampleParsed)) {
      data = [...data, ...sampleParsed];
    }
  }

  const result = IntentionsListSchema.safeParse(data);
  if (!result.success) {
    const errorDetails = result.error.issues.map((e) => `[${e.path.join('.')}] ${e.message}`).join(', ');
    throw new Error(`Validation échouée pour les intentions : ${errorDetails}`);
  }

  const sorted = result.data.slice().sort((a, b) => a.order - b.order);
  cachedAllIntentions = sorted;
  return sorted;
}

/**
 * Charge les intentions de production uniquement (sans le fichier sample).
 */
export function getProdIntentions(): Intention[] {
  if (cachedProdIntentions) return cachedProdIntentions;

  const filePath = path.resolve(process.cwd(), 'src/data/intentions.yml');
  let data: unknown[] = [];

  if (fs.existsSync(filePath)) {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = parse(raw);
    if (Array.isArray(parsed)) {
      data = [...parsed];
    }
  }

  const result = IntentionsListSchema.safeParse(data);
  if (!result.success) {
    const errorDetails = result.error.issues.map((e) => `[${e.path.join('.')}] ${e.message}`).join(', ');
    throw new Error(`Validation échouée pour les intentions prod : ${errorDetails}`);
  }

  const sorted = result.data.slice().sort((a, b) => a.order - b.order);
  cachedProdIntentions = sorted;
  return sorted;
}

/**
 * Récupère les intentions visibles selon l'environnement :
 * - En production (build), uniquement celles de src/data/intentions.yml (sans aucun sample).
 * - En développement (dev), inclut également les exemples de src/data/intentions.sample.yml.
 */
export function getVisibleIntentions(): Intention[] {
  if (import.meta.env.PROD) {
    return getProdIntentions();
  }
  return getAllIntentions();
}

export function getIntentions(): Intention[] {
  return getAllIntentions();
}

export const loadIntentions = getAllIntentions;

export function getVisibleIntentionsByChapter(chapterSlug: string): Intention[] {
  return getVisibleIntentions().filter((i) => i.chapter === chapterSlug);
}

export function getIntentionsByChapter(chapterSlug: string): Intention[] {
  return getVisibleIntentionsByChapter(chapterSlug);
}

export function getIntention(id: string): Intention | undefined {
  return getAllIntentions().find((i) => i.id === id);
}

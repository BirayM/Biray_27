import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { z } from 'astro/zod';

export const OpenerPhotoSchema = z.object({
  src: z.string().default(''),
  alt: z.string().default(''),
  source: z.enum(['personnelle', 'editoriale', 'placeholder']).default('placeholder'),
  hint: z.string().optional().default('')
});

export const ChapterSchema = z.object({
  slug: z.string().min(1, 'Le slug ne peut pas être vide'),
  order: z.number().int().positive('L\'ordre doit être un entier positif'),
  title: z.string().min(1, 'Le titre ne peut pas être vide'),
  subtitle: z.string().optional().default(''),
  theme: z.string().optional().default(''),
  layout: z.enum(['a', 'b', 'c']).default('a'),
  tone: z.enum(['paper', 'olive', 'ink', 'sand']).default('paper'),
  cardTone: z.enum(['olive', 'light', 'ink', 'rust', 'sand', 'deep']).default('light'),
  color: z.enum(['olive', 'ink', 'sand', 'rust', 'ochre', 'sage']).default('sand'),
  opener: OpenerPhotoSchema.optional().default({ src: '', alt: '', source: 'placeholder', hint: '' }),
  note: z.string().optional().default('')
});

export type Chapter = z.infer<typeof ChapterSchema>;
export type OpenerPhoto = z.infer<typeof OpenerPhotoSchema>;

export const CHAPTER_COLORS: Record<string, string> = {
  'inner-world': 'var(--c-olive)',
  'the-builder': 'var(--c-ink)',
  'the-next-chapter': 'var(--c-sand)',
  'body-and-discipline': 'var(--c-rust)',
  'own-something': 'var(--c-ochre)',
  'beyond-myself': 'var(--c-sage)'
};

export function getChapterColorVar(slugOrColor: string): string {
  if (CHAPTER_COLORS[slugOrColor]) return CHAPTER_COLORS[slugOrColor];
  if (slugOrColor === 'olive') return 'var(--c-olive)';
  if (slugOrColor === 'ink') return 'var(--c-ink)';
  if (slugOrColor === 'sand') return 'var(--c-sand)';
  if (slugOrColor === 'rust') return 'var(--c-rust)';
  if (slugOrColor === 'ochre') return 'var(--c-ochre)';
  if (slugOrColor === 'sage') return 'var(--c-sage)';
  return 'var(--c-sand)';
}

export const ChaptersListSchema = z.array(ChapterSchema).superRefine((chapters, ctx) => {
  const slugs = new Set<string>();
  const orders = new Set<number>();

  for (let i = 0; i < chapters.length; i++) {
    const ch = chapters[i];
    if (slugs.has(ch.slug)) {
      ctx.addIssue({
        code: 'custom',
        message: `Slug de chapitre dupliqué : "${ch.slug}" à l'index ${i}`,
        path: [i, 'slug']
      });
    }
    slugs.add(ch.slug);

    if (orders.has(ch.order)) {
      ctx.addIssue({
        code: 'custom',
        message: `Ordre de chapitre dupliqué : ${ch.order} pour "${ch.slug}" à l'index ${i}`,
        path: [i, 'order']
      });
    }
    orders.add(ch.order);
  }
});

let cachedChapters: Chapter[] | null = null;

export function loadChapters(customPath?: string): Chapter[] {
  if (cachedChapters && !customPath) {
    return cachedChapters;
  }

  const filePath = customPath || path.resolve(process.cwd(), 'src/data/chapters.yml');
  if (!fs.existsSync(filePath)) {
    throw new Error(`Fichier de chapitres introuvable : ${filePath}`);
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  const parsed = parse(raw);

  const result = ChaptersListSchema.safeParse(parsed);
  if (!result.success) {
    const errorDetails = result.error.issues.map((e) => `[${e.path.join('.')}] ${e.message}`).join(', ');
    throw new Error(`Validation échouée pour chapters.yml : ${errorDetails}`);
  }

  const sorted = result.data.slice().sort((a, b) => a.order - b.order);
  if (!customPath) {
    cachedChapters = sorted;
  }
  return sorted;
}

export function getChapters(): Chapter[] {
  return loadChapters();
}

export function getChapter(slug: string): Chapter | undefined {
  return getChapters().find((c) => c.slug === slug);
}

export function getChapterSlugs(): string[] {
  return getChapters().map((c) => c.slug);
}

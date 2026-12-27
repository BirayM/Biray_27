import { z } from 'astro/zod';
import { loadChapters } from './chapters.ts';
import { getIntentions } from './intentions.ts';

const chapters = loadChapters();
const chapterSlugs = chapters.map((c) => c.slug);
if (chapterSlugs.length === 0) {
  throw new Error('Aucun chapitre trouvé dans src/data/chapters.yml');
}

export const ChapterEnum = z.enum(chapterSlugs as [string, ...string[]]);

export const MIN_DATE = new Date('2026-12-01T00:00:00.000Z');
export const MAX_DATE = new Date('2027-12-31T23:59:59.999Z');

export const PhotoSchema = z.object({
  src: z.string().optional().default('').refine(
    (val) => !val || val.startsWith('/src/assets/photos/'),
    { message: 'Le chemin de la photo doit commencer par /src/assets/photos/' }
  ),
  alt: z.string().min(5, 'Le texte alternatif doit comporter entre 5 et 160 caractères').max(160, 'Le texte alternatif ne doit pas dépasser 160 caractères'),
  caption: z.string().max(120, 'La légende ne doit pas dépasser 120 caractères').optional(),
  source: z.enum(['personnelle', 'editoriale', 'placeholder']).default('personnelle')
}).superRefine((data, ctx) => {
  if (data.source !== 'placeholder' && (!data.src || data.src.trim().length === 0)) {
    ctx.addIssue({
      code: 'custom',
      message: 'Le chemin de l\'image (src) est obligatoire pour une photo personnelle ou éditoriale',
      path: ['src']
    });
  }
});

export const EntrySchema = z.object({
  title: z.string().min(3, 'Le titre doit comporter au moins 3 caractères').max(90, 'Le titre ne doit pas dépasser 90 caractères'),
  date: z.coerce.date().refine(
    (d) => !isNaN(d.getTime()) && d >= MIN_DATE && d <= MAX_DATE,
    { message: 'La date doit être comprise entre le 2026-12-01 et le 2027-12-31' }
  ),
  chapter: ChapterEnum,
  kind: z.enum(['realisation', 'etape', 'reflexion']).default('realisation'),
  summary: z.string().min(1, 'Le résumé est obligatoire').max(280, 'Le résumé ne doit pas dépasser 280 caractères'),
  photos: z.array(PhotoSchema).max(12, '12 photos maximum par réalisation').optional().default([]),
  link: z.string().regex(/^https:\/\/.+/, 'Le lien doit commencer par https://').optional(),
  featured: z.boolean().optional().default(false),
  draft: z.boolean().optional().default(false),
  intention: z.string().optional()
}).superRefine((data, ctx) => {
  if (data.intention && data.intention.trim().length > 0) {
    const allIntentions = getIntentions();
    const found = allIntentions.find((i) => i.id === data.intention);
    if (!found) {
      ctx.addIssue({
        code: 'custom',
        message: `Intention introuvable : "${data.intention}" (non déclarée dans src/data/intentions.yml)`,
        path: ['intention']
      });
    } else if (found.chapter !== data.chapter) {
      ctx.addIssue({
        code: 'custom',
        message: `Incohérence de chapitre : l'intention "${data.intention}" est associée au chapitre "${found.chapter}", mais la réalisation est dans "${data.chapter}"`,
        path: ['intention']
      });
    }
  }
});

export type EntryData = z.infer<typeof EntrySchema>;

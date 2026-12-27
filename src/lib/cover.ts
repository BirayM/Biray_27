import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { z } from 'astro/zod';

export const CoverPhotoRoleEnum = z.enum(['main', 'secondary-1', 'secondary-2']);

export const CoverPhotoSchema = z.object({
  role: CoverPhotoRoleEnum,
  src: z.string().default(''),
  alt: z.string().default(''),
  source: z.enum(['personnelle', 'editoriale', 'placeholder']).default('placeholder')
}).superRefine((data, ctx) => {
  if (data.src && data.src.trim().length > 0) {
    if (!data.src.startsWith('/src/assets/photos/')) {
      ctx.addIssue({
        code: 'custom',
        message: 'Le chemin de l\'image de couverture doit commencer par /src/assets/photos/',
        path: ['src']
      });
    }
    if (!data.alt || data.alt.trim().length < 5) {
      ctx.addIssue({
        code: 'custom',
        message: 'Le texte alternatif (alt) doit comporter au moins 5 caractères lorsqu\'une image est fournie',
        path: ['alt']
      });
    }
  }
});

export const CoverSchema = z.object({
  photos: z.array(CoverPhotoSchema).superRefine((photos, ctx) => {
    const roles = new Set<string>();
    for (let i = 0; i < photos.length; i++) {
      const p = photos[i];
      if (roles.has(p.role)) {
        ctx.addIssue({
          code: 'custom',
          message: `Rôle de photo dupliqué en couverture : "${p.role}" à l'index ${i}`,
          path: [i, 'role']
        });
      }
      roles.add(p.role);
    }
  }),
  annotation: z.string().default('a work in progress')
});

export type CoverData = z.infer<typeof CoverSchema>;
export type CoverPhoto = z.infer<typeof CoverPhotoSchema>;

let cachedCover: CoverData | null = null;

export function loadCover(customPath?: string): CoverData {
  if (cachedCover && !customPath) {
    return cachedCover;
  }

  const filePath = customPath || path.resolve(process.cwd(), 'src/data/cover.yml');
  if (!fs.existsSync(filePath)) {
    throw new Error(`Fichier de couverture introuvable : ${filePath}`);
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  const parsed = parse(raw);

  const result = CoverSchema.safeParse(parsed);
  if (!result.success) {
    const errorDetails = result.error.issues.map((e) => `[${e.path.join('.')}] ${e.message}`).join(', ');
    throw new Error(`Validation échouée pour cover.yml : ${errorDetails}`);
  }

  if (!customPath) {
    cachedCover = result.data;
  }
  return result.data;
}

export function getCover(): CoverData {
  return loadCover();
}

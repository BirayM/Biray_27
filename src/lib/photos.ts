import type { ImageMetadata } from 'astro';

// En environnement Vite/Astro, import.meta.glob est présent
// En environnement Node (tests), on initialise un fallback
const metaGlob = (import.meta as unknown as { glob?: (pattern: string, options: { eager: boolean }) => Record<string, { default?: ImageMetadata }> }).glob;

const photosMap: Record<string, { default?: ImageMetadata } | ImageMetadata> =
  typeof metaGlob === 'function'
    ? metaGlob('/src/assets/photos/**/*.{jpg,jpeg,png,webp}', { eager: true })
    : {};

/**
 * Résout le chemin d'une photo vers ses métadonnées ImageMetadata.
 * Échoue avec un message d'erreur clair si la photo n'existe pas.
 */
export function resolvePhoto(src: string, context?: string): ImageMetadata {
  if (!src) {
    throw new Error(`Chemin d'image vide${context ? ` dans ${context}` : ''}`);
  }

  const normalizedSrc = src.startsWith('/') ? src : `/${src}`;
  const entry = photosMap[normalizedSrc];

  if (!entry) {
    const available = Object.keys(photosMap).join(', ') || '(aucune photo disponible dans src/assets/photos/)';
    throw new Error(
      `Photo introuvable : "${src}"${context ? ` (référencée dans ${context})` : ''}.\nPhotos disponibles : ${available}`
    );
  }

  return ((entry as { default?: ImageMetadata }).default || (entry as unknown as ImageMetadata));
}

export function hasPhoto(src: string): boolean {
  const normalizedSrc = src.startsWith('/') ? src : `/${src}`;
  return Boolean(photosMap[normalizedSrc]);
}

export function getAvailablePhotos(): string[] {
  return Object.keys(photosMap);
}

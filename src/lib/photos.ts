import type { ImageMetadata } from 'astro';

// En environnement Vite/Astro, import.meta.glob est transformé statiquement à la compilation
// En environnement pur Node (tests unitaires sans Vite), le catch capture l'absence d'import.meta.glob
let rawPhotosMap: Record<string, { default?: ImageMetadata } | ImageMetadata> = {};
try {
  rawPhotosMap = import.meta.glob('/src/assets/photos/**/*.{jpg,jpeg,png,webp}', { eager: true });
} catch {
  rawPhotosMap = {};
}

// Normaliser les clés pour correspondre aux chemins écrits par l'admin : /src/assets/photos/...
const photosMap: Record<string, { default?: ImageMetadata } | ImageMetadata> = {};
for (const [key, value] of Object.entries(rawPhotosMap)) {
  const normalizedKey = key.startsWith('/') ? key : `/${key}`;
  photosMap[normalizedKey] = value;
}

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

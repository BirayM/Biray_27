import { getCollection, type CollectionEntry } from 'astro:content';

export type Entry = CollectionEntry<'entries'>;

/**
 * Récupère toutes les entrées de réalisations triées par date décroissante, puis par titre.
 */
export async function getAllEntries(): Promise<Entry[]> {
  const all = await getCollection('entries');
  return all.slice().sort((a, b) => {
    const dateDiff = new Date(b.data.date).getTime() - new Date(a.data.date).getTime();
    if (dateDiff !== 0) return dateDiff;
    return a.data.title.localeCompare(b.data.title);
  });
}

/**
 * Récupère les entrées visibles selon l'environnement :
 * - En production (build), les brouillons (draft: true) sont TOUJOURS exclus.
 * - En développement (dev), ils sont inclus si includeDrafts est vrai (par défaut).
 */
export async function getVisibleEntries(options?: {
  chapter?: string;
  month?: string; // Format 'YYYY-MM'
  includeDrafts?: boolean;
}): Promise<Entry[]> {
  const isProd = import.meta.env.PROD;
  const allowDrafts = isProd ? false : (options?.includeDrafts ?? true);

  const entries = await getAllEntries();

  return entries.filter((entry) => {
    if (!allowDrafts && entry.data.draft) {
      return false;
    }
    if (options?.chapter && entry.data.chapter !== options.chapter) {
      return false;
    }
    if (options?.month) {
      const entryMonth = new Date(entry.data.date).toISOString().slice(0, 7);
      if (entryMonth !== options.month) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Récupère les entrées visibles d'un chapitre spécifique.
 */
export async function getEntriesByChapter(chapterSlug: string): Promise<Entry[]> {
  return getVisibleEntries({ chapter: chapterSlug });
}

/**
 * Compte le nombre d'entrées publiées (non-brouillon) par slug de chapitre.
 */
export function countEntriesByChapter(entries: Entry[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const entry of entries) {
    // Si c'est un draft en prod, ne pas compter
    if (import.meta.env.PROD && entry.data.draft) {
      continue;
    }
    counts[entry.data.chapter] = (counts[entry.data.chapter] || 0) + 1;
  }
  return counts;
}

/**
 * Formate une date en chaîne lisible française.
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

const MONTHS_SHORT_FR = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOÛ', 'SEP', 'OCT', 'NOV', 'DÉC'];

export function formatShortDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = String(d.getDate()).padStart(2, '0');
  const month = MONTHS_SHORT_FR[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

/**
 * Formate une date en code ISO YYYY-MM-DD.
 */
export function formatISODate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
}

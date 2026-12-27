import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { EntrySchema, PhotoSchema } from '../src/lib/schema.ts';
import { loadChapters, ChaptersListSchema } from '../src/lib/chapters.ts';
import { resolvePhoto } from '../src/lib/photos.ts';

test('1. Les slugs de .pages.yml et chapters.yml sont strictement identiques et synchronisés', () => {
  const pagesConfigRaw = fs.readFileSync(path.resolve(process.cwd(), '.pages.yml'), 'utf-8');
  const pagesConfig = parse(pagesConfigRaw);

  const entriesCollection = pagesConfig.content.find((c) => c.name === 'entries');
  assert.ok(entriesCollection, 'Collection entries trouvée dans .pages.yml');

  const chapterField = entriesCollection.fields.find((f) => f.name === 'chapter');
  assert.ok(chapterField, 'Champ chapter trouvé dans entries');

  const pagesSlugs = chapterField.options.values.map((v) => v.value);

  const chapters = loadChapters();
  const dataSlugs = chapters.map((c) => c.slug);

  assert.deepEqual(
    pagesSlugs,
    dataSlugs,
    `Désynchronisation détectée : .pages.yml a [${pagesSlugs}] mais chapters.yml a [${dataSlugs}]`
  );
});

test('2. Un document valide respectant le modèle passe le schéma', () => {
  const valid = {
    title: 'Premier cluster Kubernetes monté à la main',
    date: '2027-01-14',
    chapter: 'the-builder',
    kind: 'realisation',
    summary: 'Trois nœuds, un ingress et un déploiement qui tient.',
    photos: [
      {
        src: '/src/assets/photos/the-builder/cluster-notes.jpg',
        alt: 'Carnet ouvert avec un schéma de cluster dessiné à la main',
        caption: 'Notes de la nuit, version 3',
        source: 'personnelle'
      }
    ],
    link: 'https://github.com/exemple/k8s-lab',
    featured: false,
    draft: true
  };

  const parsed = EntrySchema.safeParse(valid);
  assert.equal(parsed.success, true);
});

test('3. Échec si title est manquant, inférieur à 3 caractères ou supérieur à 90 caractères', () => {
  const base = {
    date: '2027-01-14',
    chapter: 'the-builder',
    summary: 'Résumé valide'
  };

  // Manquant
  const resMissing = EntrySchema.safeParse(base);
  assert.equal(resMissing.success, false);

  // Trop court
  const resTooShort = EntrySchema.safeParse({ ...base, title: 'ab' });
  assert.equal(resTooShort.success, false);

  // Trop long (>90)
  const resTooLong = EntrySchema.safeParse({ ...base, title: 'a'.repeat(91) });
  assert.equal(resTooLong.success, false);
});

test('4. Échec si chapter est inconnu', () => {
  const invalid = {
    title: 'Titre valide',
    date: '2027-01-14',
    chapter: 'chapitre-inexistant',
    summary: 'Résumé valide'
  };

  const res = EntrySchema.safeParse(invalid);
  assert.equal(res.success, false);
});

test('5. Échec si date est en dehors de la plage 2026-12-01 à 2027-12-31', () => {
  const base = {
    title: 'Titre valide',
    chapter: 'the-builder',
    summary: 'Résumé valide'
  };

  // Trop tôt (2026-11-30)
  const resTooEarly = EntrySchema.safeParse({ ...base, date: '2026-11-30' });
  assert.equal(resTooEarly.success, false);

  // Trop tard (2028-01-01)
  const resTooLate = EntrySchema.safeParse({ ...base, date: '2028-01-01' });
  assert.equal(resTooLate.success, false);

  // Valide borne début (2026-12-01)
  const resMin = EntrySchema.safeParse({ ...base, date: '2026-12-01' });
  assert.equal(resMin.success, true);

  // Valide borne fin (2027-12-31)
  const resMax = EntrySchema.safeParse({ ...base, date: '2027-12-31' });
  assert.equal(resMax.success, true);
});

test('6. Échec si le chemin photo ne commence pas par /src/assets/photos/', () => {
  const invalidPhoto = {
    src: '/public/images/test.jpg',
    alt: 'Description valide',
    source: 'personnelle'
  };

  const res = PhotoSchema.safeParse(invalidPhoto);
  assert.equal(res.success, false);
});

test('7. Échec si alt photo est trop court (< 5 caractères)', () => {
  const invalidPhoto = {
    src: '/src/assets/photos/test.jpg',
    alt: 'Chat',
    source: 'personnelle'
  };

  const res = PhotoSchema.safeParse(invalidPhoto);
  assert.equal(res.success, false);
});

test('8. Rejet des doublons de slug ou d\'ordre dans les chapitres', () => {
  const dupSlug = [
    { slug: 'same', order: 1, title: 'A' },
    { slug: 'same', order: 2, title: 'B' }
  ];
  assert.equal(ChaptersListSchema.safeParse(dupSlug).success, false);

  const dupOrder = [
    { slug: 'a', order: 1, title: 'A' },
    { slug: 'b', order: 1, title: 'B' }
  ];
  assert.equal(ChaptersListSchema.safeParse(dupOrder).success, false);
});

test('9. resolvePhoto lève une exception explicite si une photo est introuvable', () => {
  assert.throws(
    () => {
      resolvePhoto('/src/assets/photos/inexistant.jpg', 'test-file.md');
    },
    /Photo introuvable : "\/src\/assets\/photos\/inexistant\.jpg" \(référencée dans test-file\.md\)/
  );
});

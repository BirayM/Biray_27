import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadCover, CoverSchema, CoverPhotoSchema } from '../src/lib/cover.ts';

function getIndexHtml() {
  const indexPath = path.resolve(process.cwd(), 'dist/index.html');
  assert.ok(
    fs.existsSync(indexPath),
    'dist/index.html doit exister (exécutez npm run build avant)'
  );
  return fs.readFileSync(indexPath, 'utf-8');
}

test('Lot 1 - 1. Le fichier cover.yml est valide et conforme au schéma', () => {
  const cover = loadCover();
  assert.ok(cover);
  assert.equal(cover.photos.length, 3);
  const roles = cover.photos.map((p) => p.role);
  assert.deepEqual(roles, ['main', 'secondary-1', 'secondary-2']);
});

test('Lot 1 - 2. Échec si src de photo ne commence pas par /src/assets/photos/', () => {
  const invalid = {
    role: 'main',
    src: '/public/photos/test.jpg',
    alt: 'Description valide',
    source: 'personnelle'
  };
  assert.equal(CoverPhotoSchema.safeParse(invalid).success, false);
});

test('Lot 1 - 3. Échec si alt est trop court (< 5 car.) quand src est renseigné', () => {
  const invalid = {
    role: 'main',
    src: '/src/assets/photos/main.jpg',
    alt: 'Test',
    source: 'personnelle'
  };
  assert.equal(CoverPhotoSchema.safeParse(invalid).success, false);
});

test('Lot 1 - 4. Échec si un rôle est dupliqué dans cover.photos', () => {
  const invalid = {
    photos: [
      { role: 'main', src: '', alt: '', source: 'placeholder' },
      { role: 'main', src: '', alt: '', source: 'placeholder' },
      { role: 'secondary-2', src: '', alt: '', source: 'placeholder' }
    ],
    annotation: 'notes'
  };
  assert.equal(CoverSchema.safeParse(invalid).success, false);
});

test('Lot 1 - 5. Aucun code couleur hex (#...) hors de tokens.css dans src/', () => {
  const srcDir = path.resolve(process.cwd(), 'src');
  const hexRegex = /(?<!&)(#[0-9a-fA-F]{3,8})\b/g;

  function scanDir(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanDir(fullPath);
      } else if (
        (entry.name.endsWith('.astro') || entry.name.endsWith('.css') || entry.name.endsWith('.ts')) &&
        entry.name !== 'tokens.css'
      ) {
        const content = fs.readFileSync(fullPath, 'utf-8');
        const matches = content.match(hexRegex);
        assert.equal(
          matches,
          null,
          `Code couleur hex interdit trouvé dans ${entry.name} : ${matches?.join(', ')}`
        );
      }
    }
  }

  scanDir(srcDir);
});

test('Lot 1 - 6. 0 octet de script JS client dans dist/index.html', () => {
  const html = getIndexHtml();
  const scriptTags = html.match(/<script\b[^>]*>/gi);
  assert.equal(scriptTags, null, 'Aucune balise <script> ne doit être présente sur la couverture');
});

test('Lot 1 - 7. Les cadres affichent correctement les photos réelles ou les placeholders', () => {
  const html = getIndexHtml();
  const cover = loadCover();
  const hasRealPhotos = cover.photos.some((p) => p.src && p.src.length > 0);
  if (hasRealPhotos) {
    assert.ok(
      html.includes('_astro/biray-') || html.includes('biray-'),
      'Les photos réelles doivent être rendues'
    );
  } else {
    const placeholderCount = (html.match(/PLACEHOLDER/g) || []).length;
    assert.equal(placeholderCount, 3);
  }
});

test('Lot 1 - 8. Les 6 chapitres sont liés avec le préfixe /Biray_27/chapters/', () => {
  const html = getIndexHtml();
  const expectedSlugs = [
    'inner-world',
    'the-builder',
    'the-next-chapter',
    'body-and-discipline',
    'own-something',
    'beyond-myself'
  ];

  for (const slug of expectedSlugs) {
    assert.ok(
      html.includes(`/Biray_27/chapters/${slug}/`),
      `Lien manquant pour le chapitre ${slug}`
    );
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { EntrySchema } from '../src/lib/schema.ts';
import { getChapters } from '../src/lib/chapters.ts';
import { loadIntentions } from '../src/lib/intentions.ts';

test('Lot 2 - 1. Les intentions sont validées avec le schéma IntentionSchema', () => {
  const intentions = loadIntentions(true);
  assert.ok(Array.isArray(intentions));
  for (const item of intentions) {
    assert.match(item.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(item.text.length >= 10 && item.text.length <= 160);
  }
});

test('Lot 2 - 2. Échec du schéma si une réalisation est liée à une intention d\'un autre chapitre', () => {
  const invalid = {
    title: 'Réalisation sur mauvais chapitre',
    date: '2027-02-18',
    chapter: 'inner-world', // Chapitre différent de l'intention builder-k8s-mastery
    kind: 'realisation',
    summary: 'Test d\'incohérence entre chapitre et intention',
    intention: 'builder-k8s-mastery', // Appartient à the-builder
    draft: true
  };

  const parsed = EntrySchema.safeParse(invalid);
  assert.equal(parsed.success, false, 'Le schéma aurait dû rejeter l\'incohérence de chapitre');
  const errorMsg = parsed.error?.issues.map((i) => i.message).join(' ');
  assert.match(errorMsg, /Incohérence de chapitre/);
});

test('Lot 2 - 3. Les 6 pages chapitres sont bien générées dans dist/', () => {
  const chapters = getChapters();
  for (const ch of chapters) {
    const pagePath = path.resolve(process.cwd(), `dist/chapters/${ch.slug}/index.html`);
    assert.ok(fs.existsSync(pagePath), `Page manquante : dist/chapters/${ch.slug}/index.html`);
    const html = fs.readFileSync(pagePath, 'utf-8');
    const escapedTitle = ch.title.replace(/&/g, '&amp;');
    assert.ok(
      html.includes(ch.title) || html.includes(escapedTitle),
      `Le titre du chapitre ${ch.title} doit être présent`
    );
  }
});

test('Lot 2 - 4. En production, les données d\'exemple draft: true sont absentes de dist/', () => {
  const distDir = path.resolve(process.cwd(), 'dist');

  function scanHtmlFiles(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanHtmlFiles(fullPath);
      } else if (entry.name.endsWith('.html')) {
        const content = fs.readFileSync(fullPath, 'utf-8');
        assert.equal(
          content.includes('Cluster Kubernetes multi-régions opérationnel'),
          false,
          `Titre draft trouvé dans ${fullPath}`
        );
        assert.equal(
          content.includes('Mise en place de la stack MLOps'),
          false,
          `Titre draft trouvé dans ${fullPath}`
        );
      }
    }
  }

  scanHtmlFiles(distDir);
});

test('Lot 2 - 5. Le badge affiche ISSUE Nº 001 avec le caractère ordinal U+00BA', () => {
  const indexPath = path.resolve(process.cwd(), 'dist/index.html');
  const html = fs.readFileSync(indexPath, 'utf-8');
  assert.ok(
    html.includes('ISSUE N\u00BA 001') || html.includes('ISSUE Nº 001'),
    'Le badge d\'édition doit contenir le caractère ordinal U+00BA'
  );
  // S\'assurer que le signe degré ° (U+00B0) n\'est pas utilisé pour le numéro
  assert.equal(html.includes('ISSUE N\u00B0 001'), false, 'Ne doit pas utiliser le signe degré U+00B0');
});

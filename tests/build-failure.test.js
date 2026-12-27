import test from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const entriesDir = path.resolve(process.cwd(), 'src/content/entries');

test('10. Un fichier invalide fait échouer le build avec un message nommant le fichier', () => {
  const badFilePath = path.join(entriesDir, '__test_invalid_entry.md');
  const badContent = `---
title: "X"
date: 2025-01-01
chapter: invalid-chapter
kind: realisation
summary: "Résumé court"
---
`;

  try {
    fs.writeFileSync(badFilePath, badContent, 'utf-8');
    assert.throws(
      () => {
        execSync('npx astro build', { stdio: 'pipe' });
      },
      (err) => {
        const output = (err.stderr?.toString() || '') + (err.stdout?.toString() || '');
        return (
          output.includes('__test_invalid_entry') &&
          output.includes('InvalidContentEntryDataError')
        );
      },
      'Le build aurait dû échouer en nommant le fichier invalide'
    );
  } finally {
    if (fs.existsSync(badFilePath)) {
      fs.unlinkSync(badFilePath);
    }
  }
});

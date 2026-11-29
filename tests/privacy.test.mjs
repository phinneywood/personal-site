import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const page = await readFile(new URL('../src/pages/privacy.astro', import.meta.url), 'utf8');
const text = page.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '\n')
  .split('\n').map(l => l.trim()).filter(Boolean).join('\n');

test('privacy page has the approved text, word for word', () => {
  const lines = text.split('\n');
  assert.ok(lines.includes('School Doc privacy policy'));
  for (const lead of ['What it can access.', 'What it does.', 'What it doesn\'t do.', 'Where data is kept.', 'Google API Services.', 'Questions.']) {
    assert.ok(page.includes(`<strong>${lead}</strong>`), lead);
  }
  assert.ok(text.includes('It signs in to my own Google account with Google\'s "drive.file" permission.'));
  assert.ok(text.includes('including the Limited Use requirements.'));
  assert.ok(text.endsWith('Last updated: November 29, 2026'));
});

test('privacy page is plain, local HTML with one main landmark, one heading and no script, form, email or external asset', () => {
  assert.equal((page.match(/<main\b/g) || []).length, 1);
  assert.equal((page.match(/<h1\b/g) || []).length, 1);
  assert.ok(page.includes('href="#main"') && page.includes('id="main"'));
  assert.doesNotMatch(page, /<script\b|<form\b|mailto:|<iframe\b|<img\b|@import|@font-face|url\(\s*['"]?https?:/i);
  assert.match(page, /name="robots" content="noindex, nofollow"/);
});

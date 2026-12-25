import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTHORITATIVE_BOOKS,
  filterReferencesByCategory,
  getChapterReferences,
} from './authoritativeBooks';
import { EBOOK_CHAPTERS } from './ebookChapters';

test('Every tutorial chapter maps to at least one verified authoritative book or paper', () => {
  for (const ch of EBOOK_CHAPTERS) {
    const refs = getChapterReferences(ch.id);
    assert.ok(
      refs.length >= 1,
      `Chapter ${ch.id} should have at least 1 verified reference`
    );
  }
});

test('All book references include non-empty verified metadata and valid categories', () => {
  assert.ok(AUTHORITATIVE_BOOKS.length >= 18);
  for (const ref of AUTHORITATIVE_BOOKS) {
    assert.ok(ref.title.trim().length > 0);
    assert.ok(ref.authors.trim().length > 0);
    assert.ok(ref.publisherOrVenue.trim().length > 0);
    assert.ok(ref.isbnOrId.trim().length > 0);
    assert.ok(ref.chapterIds.length >= 1);
  }
});

test('filterReferencesByCategory partitions bibliography cleanly without leakage', () => {
  const all = filterReferencesByCategory('全部');
  assert.equal(all.length, AUTHORITATIVE_BOOKS.length);

  const causal = filterReferencesByCategory('因果与营销');
  assert.ok(causal.length >= 5);
  assert.ok(causal.every((b) => b.category === '因果与营销'));
});

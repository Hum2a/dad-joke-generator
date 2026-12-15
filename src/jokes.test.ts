import { describe, expect, it, vi } from 'vitest';
import { FALLBACK_JOKES, fetchRandomJoke, groanRating, searchJokes } from './jokes';

describe('jokes', () => {
  it('fetches a random joke', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ id: 'x', joke: 'hi' }) })));
    await expect(fetchRandomJoke()).resolves.toEqual({ id: 'x', joke: 'hi' });
  });
  it('searches jokes', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ results: [{ id: 'y', joke: 'yo' }] }) })));
    await expect(searchJokes('yo')).resolves.toHaveLength(1);
  });
  it('groan rating is 1-5 and deterministic', () => {
    for (const j of FALLBACK_JOKES) {
      expect(groanRating(j.joke)).toBeGreaterThanOrEqual(1);
      expect(groanRating(j.joke)).toBeLessThanOrEqual(5);
      expect(groanRating(j.joke)).toBe(groanRating(j.joke));
    }
  });
});

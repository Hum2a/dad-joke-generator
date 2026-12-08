import { afterEach, describe, expect, it, vi } from 'vitest';
import dadjoke, { FALLBACK_JOKES, USER_AGENT } from '../src/index.js';

const joke = { id: 'abc123', joke: 'A remote joke.', status: 200 };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('dadjoke()', () => {
  it('requests a random joke with the User-Agent icanhazdadjoke asks for', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(joke));
    const result = await dadjoke({ fetch: fetchMock });

    expect(result).toEqual({ id: 'abc123', joke: 'A remote joke.' });
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://icanhazdadjoke.com/');
    const headers = new Headers(init.headers);
    expect(headers.get('Accept')).toBe('application/json');
    expect(headers.get('User-Agent')).toBe(USER_AGENT);
  });

  it('uses an offline joke when offline is set and does not call fetch', async () => {
    const fetchMock = vi.fn();
    const result = await dadjoke({ offline: true, fetch: fetchMock });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(FALLBACK_JOKES).toContainEqual(result);
  });

  it('falls back to the offline list when the network fails', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('network down'));
    const result = await dadjoke({ fetch: fetchMock });
    expect(FALLBACK_JOKES).toContainEqual(result);
  });

  it('falls back when the API responds with an error status', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'nope' }, 500));
    const result = await dadjoke({ fetch: fetchMock });
    expect(FALLBACK_JOKES).toContainEqual(result);
  });

  it('does not swallow an aborted request', async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchMock = vi.fn().mockRejectedValue(Object.assign(new Error('aborted'), { name: 'AbortError' }));
    await expect(dadjoke({ fetch: fetchMock, signal: controller.signal })).rejects.toThrow(/aborted/);
  });
});

describe('dadjoke.search', () => {
  it('passes the term to the search endpoint', async () => {
    const page = {
      current_page: 1,
      limit: 20,
      next_page: 1,
      previous_page: 1,
      results: [joke],
      search_term: 'noodle',
      status: 200,
      total_jokes: 1,
      total_pages: 1,
    };
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(page));
    const result = await dadjoke.search('noodle', { fetch: fetchMock, limit: 5, page: 2 });

    expect(result.results).toEqual([{ id: 'abc123', joke: 'A remote joke.' }]);
    const [url] = fetchMock.mock.calls[0] as [string];
    expect(url).toContain('/search?');
    expect(url).toContain('term=noodle');
    expect(url).toContain('limit=5');
    expect(url).toContain('page=2');
  });

  it('searches the offline list without the network', async () => {
    const fetchMock = vi.fn();
    const result = await dadjoke.search('cheese', { offline: true, fetch: fetchMock });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.total_jokes).toBeGreaterThan(0);
    expect(result.results.every((entry) => entry.joke.toLowerCase().includes('cheese'))).toBe(true);
  });

  it('falls back to an offline search when fetch throws', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('offline'));
    const result = await dadjoke.search('bicycle', { fetch: fetchMock });
    expect(result.results[0]?.id).toBe('offline-11');
  });
});

describe('dadjoke.byId', () => {
  it('loads a joke by id', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(joke));
    const result = await dadjoke.byId('abc123', { fetch: fetchMock });
    expect(result.id).toBe('abc123');
    const [url] = fetchMock.mock.calls[0] as [string];
    expect(url).toBe('https://icanhazdadjoke.com/j/abc123');
  });

  it('reads a known id from the offline list', async () => {
    const result = await dadjoke.byId('offline-04', { offline: true });
    expect(result.joke).toMatch(/impasta/);
  });

  it('uses the offline joke when the network fails for a known id', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('down'));
    const result = await dadjoke.byId('offline-09', { fetch: fetchMock });
    expect(result.joke).toMatch(/Nacho cheese/);
  });

  it('rethrows when the id is unknown and the network fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'not found' }, 404));
    await expect(dadjoke.byId('missing', { fetch: fetchMock })).rejects.toThrow(/404/);
  });

  it('rejects an empty id', async () => {
    await expect(dadjoke.byId('')).rejects.toThrow(TypeError);
  });
});

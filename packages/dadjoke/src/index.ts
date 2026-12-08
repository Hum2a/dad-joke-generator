import { FALLBACK_JOKES, pickRandom } from './fallback.js';
import type { DadjokeFn, DadjokeOptions, Joke, SearchOptions, SearchPage } from './types.js';

export const API_ORIGIN = 'https://icanhazdadjoke.com';

/** Identifies this client, as the icanhazdadjoke API requests. */
export const USER_AGENT = '@hum2a/dadjoke (https://github.com/Hum2a/dad-joke-generator)';

export type { DadjokeFn, DadjokeOptions, Joke, SearchOptions, SearchPage };
export { FALLBACK_JOKES };

function isAbort(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  return error instanceof Error && error.name === 'AbortError';
}

async function request(path: string, options: DadjokeOptions): Promise<unknown> {
  const fetchImpl = options.fetch ?? globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    throw new Error('global fetch is not available (Node 18+ required)');
  }

  const response = await fetchImpl(`${API_ORIGIN}${path}`, {
    headers: {
      Accept: 'application/json',
      'User-Agent': USER_AGENT,
    },
    signal: options.signal,
  });

  if (!response.ok) {
    throw new Error(`icanhazdadjoke responded with ${response.status} for ${path}`);
  }

  return response.json();
}

function asJoke(value: unknown): Joke {
  if (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'joke' in value &&
    typeof value.id === 'string' &&
    typeof value.joke === 'string'
  ) {
    return { id: value.id, joke: value.joke };
  }
  throw new Error('icanhazdadjoke returned an unexpected payload');
}

function searchOffline(term: string, options: SearchOptions): SearchPage {
  const limit = clampLimit(options.limit);
  const page = clampPage(options.page);
  const needle = term.trim().toLowerCase();
  const matched = FALLBACK_JOKES.filter((joke) => {
    if (needle.length === 0) return true;
    return joke.joke.toLowerCase().includes(needle) || joke.id.toLowerCase().includes(needle);
  });
  const totalJokes = matched.length;
  const totalPages = Math.max(1, Math.ceil(totalJokes / limit) || 1);
  const start = (page - 1) * limit;

  return {
    current_page: page,
    limit,
    next_page: Math.min(page + 1, totalPages),
    previous_page: Math.max(page - 1, 1),
    results: matched.slice(start, start + limit),
    search_term: term,
    status: 200,
    total_jokes: totalJokes,
    total_pages: totalPages,
  };
}

function clampLimit(limit: number | undefined): number {
  if (limit === undefined || !Number.isFinite(limit)) return 20;
  return Math.min(30, Math.max(1, Math.trunc(limit)));
}

function clampPage(page: number | undefined): number {
  if (page === undefined || !Number.isFinite(page)) return 1;
  return Math.max(1, Math.trunc(page));
}

function findOffline(id: string): Joke {
  const joke = FALLBACK_JOKES.find((entry) => entry.id === id);
  if (!joke) {
    throw new Error(`No offline joke with id "${id}"`);
  }
  return joke;
}

async function randomJoke(options: DadjokeOptions = {}): Promise<Joke> {
  if (options.offline) return pickRandom();
  try {
    return asJoke(await request('/', options));
  } catch (error) {
    if (isAbort(error, options.signal)) throw error;
    return pickRandom();
  }
}

async function searchJokes(term: string, options: SearchOptions = {}): Promise<SearchPage> {
  if (typeof term !== 'string') {
    throw new TypeError('dadjoke.search(term) expects a string');
  }
  if (options.offline) return searchOffline(term, options);
  try {
    const params = new URLSearchParams({
      term,
      page: String(clampPage(options.page)),
      limit: String(clampLimit(options.limit)),
    });
    const payload = (await request(`/search?${params.toString()}`, options)) as SearchPage;
    return {
      ...payload,
      results: Array.isArray(payload.results) ? payload.results.map((joke) => asJoke(joke)) : [],
    };
  } catch (error) {
    if (isAbort(error, options.signal)) throw error;
    return searchOffline(term, options);
  }
}

async function jokeById(id: string, options: DadjokeOptions = {}): Promise<Joke> {
  if (typeof id !== 'string' || id.length === 0) {
    throw new TypeError('dadjoke.byId(id) expects a non-empty id');
  }
  if (options.offline) return findOffline(id);
  try {
    return asJoke(await request(`/j/${encodeURIComponent(id)}`, options));
  } catch (error) {
    if (isAbort(error, options.signal)) throw error;
    try {
      return findOffline(id);
    } catch {
      throw error;
    }
  }
}

export const dadjoke = randomJoke as DadjokeFn;
dadjoke.search = searchJokes;
dadjoke.byId = jokeById;

export default dadjoke;

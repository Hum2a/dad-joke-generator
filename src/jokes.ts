export interface Joke { id: string; joke: string }

export const FALLBACK_JOKES: Joke[] = [
  { id: 'fallback-1', joke: "I'm afraid for the calendar. Its days are numbered." },
  { id: 'fallback-2', joke: 'Why did the scarecrow win an award? Because he was outstanding in his field.' },
  { id: 'fallback-3', joke: 'I only know 25 letters of the alphabet. I don’t know y.' },
  { id: 'fallback-4', joke: 'What did the ocean say to the beach? Nothing, it just waved.' },
];

const HEADERS = { Accept: 'application/json' };

export async function fetchRandomJoke(signal?: AbortSignal): Promise<Joke> {
  const res = await fetch('https://icanhazdadjoke.com/', { headers: HEADERS, signal });
  if (!res.ok) throw new Error(`icanhazdadjoke responded ${res.status}`);
  const data = (await res.json()) as Partial<Joke>;
  if (!data.joke) throw new Error('Unexpected joke payload');
  return { id: data.id ?? crypto.randomUUID(), joke: data.joke };
}

export async function searchJokes(term: string, signal?: AbortSignal): Promise<Joke[]> {
  const res = await fetch(
    `https://icanhazdadjoke.com/search?term=${encodeURIComponent(term)}&limit=10`,
    { headers: HEADERS, signal },
  );
  if (!res.ok) throw new Error(`icanhazdadjoke responded ${res.status}`);
  const data = (await res.json()) as { results?: Joke[] };
  return data.results ?? [];
}

export function groanRating(joke: string): number {
  // Deterministic pseudo-rating: longer puns groan harder. 1-5.
  const score = [...joke].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return 1 + (score % 5);
}

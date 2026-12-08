import type { Joke } from './types.js';

/** Original offline jokes. Used when the network fails or `offline: true`. */
export const FALLBACK_JOKES: readonly Joke[] = [
  { id: 'offline-01', joke: 'I used to hate facial hair, but then it grew on me.' },
  { id: 'offline-02', joke: "Why don't scientists trust atoms? Because they make up everything." },
  { id: 'offline-03', joke: 'I am reading a book about anti-gravity. It is impossible to put down.' },
  { id: 'offline-04', joke: 'What do you call a fake noodle? An impasta.' },
  { id: 'offline-05', joke: 'I would tell you a construction joke, but I am still working on it.' },
  { id: 'offline-06', joke: 'Why did the scarecrow win an award? He was outstanding in his field.' },
  { id: 'offline-07', joke: 'I only know 25 letters of the alphabet. I do not know y.' },
  { id: 'offline-08', joke: 'Parallel lines have so much in common. It is a shame they will never meet.' },
  { id: 'offline-09', joke: 'What do you call cheese that is not yours? Nacho cheese.' },
  { id: 'offline-10', joke: 'I told my computer I needed a break, and now it will not stop sending me KitKats.' },
  { id: 'offline-11', joke: 'Why did the bicycle fall over? It was two tired.' },
  { id: 'offline-12', joke: 'I am on a seafood diet. I see food and I eat it.' },
  { id: 'offline-13', joke: 'Did you hear about the mathematician who is afraid of negative numbers? He will stop at nothing to avoid them.' },
  { id: 'offline-14', joke: 'What sits at the bottom of the sea and twitches? A nervous wreck.' },
  { id: 'offline-15', joke: 'I asked the librarian if the library had any books on paranoia. She whispered, "They are right behind you."' },
  { id: 'offline-16', joke: 'Why do seagulls fly over the sea? Because if they flew over the bay they would be bagels.' },
];

export function pickRandom(jokes: readonly Joke[] = FALLBACK_JOKES): Joke {
  const index = Math.floor(Math.random() * jokes.length);
  return jokes[index] ?? jokes[0];
}

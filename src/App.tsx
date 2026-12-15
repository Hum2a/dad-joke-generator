import { useCallback, useEffect, useRef, useState } from 'react';
import Aurora from './components/react-bits/Aurora';
import Particles from './components/react-bits/Particles';
import BlurText from './components/react-bits/BlurText';
import SplitText from './components/react-bits/SplitText';
import Magnet from './components/react-bits/Magnet';
import ClickSpark from './components/react-bits/ClickSpark';
import SpotlightCard from './components/react-bits/SpotlightCard';
import GradientText from './components/react-bits/GradientText';
import ShinyText from './components/react-bits/ShinyText';
import { FALLBACK_JOKES, fetchRandomJoke, groanRating, searchJokes, type Joke } from './jokes';

const MARQUEE = 'GROAN ★ PUN ★ DAD ENERGY ★ NO REFUNDS ★ GROAN ★ PUN ★ DAD ENERGY ★ NO REFUNDS ★ ';

export default function App() {
  const [joke, setJoke] = useState<Joke>(FALLBACK_JOKES[0]);
  const [history, setHistory] = useState<Joke[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<Joke[]>([]);
  const [count, setCount] = useState(0);
  const abort = useRef<AbortController | null>(null);

  const next = useCallback(async () => {
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setLoading(true);
    setError(null);
    setCopied(false);
    try {
      const fresh = await fetchRandomJoke(ctrl.signal);
      setJoke((prev) => {
        setHistory((h) => [prev, ...h].slice(0, 12));
        return fresh;
      });
      setCount((c) => c + 1);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setError('The joke vault is unreachable — serving a vintage fallback groan.');
        setJoke(FALLBACK_JOKES[Math.floor(Math.random() * FALLBACK_JOKES.length)]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void next(); }, [next]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.code === 'Space' || e.key.toLowerCase() === 'n') { e.preventDefault(); void next(); }
      if (e.key.toLowerCase() === 'c') void copy();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const copy = async () => {
    try { await navigator.clipboard.writeText(joke.joke); setCopied(true); } catch { setCopied(false); }
  };

  const share = async () => {
    const data = { title: 'Dad Joke Overdrive', text: joke.joke, url: location.href };
    if (navigator.share) { try { await navigator.share(data); } catch { /* dismissed */ } }
    else void copy();
  };

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!term.trim()) return;
    setLoading(true); setError(null);
    try { setResults(await searchJokes(term.trim())); }
    catch { setError('Search failed — the vault door is stuck.'); setResults([]); }
    finally { setLoading(false); }
  };

  return (
    <ClickSpark sparkColor={['#facc15', '#ec4899', '#22d3ee']} sparkCount={14} sparkRadius={42}>
      <div className="stage">
        <div className="bg" aria-hidden="true">
          <Aurora colorStops={['#f59e0b', '#ec4899', '#06b6d4']} amplitude={1.2} blend={0.6} speed={0.7} />
        </div>
        <div className="bg particles" aria-hidden="true">
          <Particles particleCount={160} particleColors={['#facc15', '#f472b6', '#67e8f9', '#ffffff']} speed={0.35} moveParticlesOnHover />
        </div>

        <div className="marquee" aria-hidden="true"><span>{MARQUEE.repeat(3)}</span></div>

        <main className="wrap">
          <p className="kicker"><ShinyText text="EST. FOREVER · ZERO SHAME · INFINITE GROANS" speed={3} /></p>
          <h1 className="title">
            <SplitText text="DAD JOKE" splitType="chars" delay={45} />
            <GradientText colors={['#facc15', '#ec4899', '#22d3ee', '#facc15']} animationSpeed={5}>
              OVERDRIVE
            </GradientText>
          </h1>

          <SpotlightCard className="joke-card" spotlightColor="rgba(250, 204, 21, 0.28)">
            <div className="joke-meta">
              <span>JOKE #{count + 1}</span>
              <span aria-label={`Groan rating ${groanRating(joke.joke)} of 5`}>
                {'😬'.repeat(groanRating(joke.joke))}
              </span>
            </div>
            <div key={joke.id} aria-live="polite">
              <BlurText text={joke.joke} className="joke-text" delay={28} animateBy="words" />
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            <div className="actions">
              <Magnet padding={60} magnetStrength={3}>
                <button className="big-btn" onClick={() => void next()} disabled={loading}>
                  {loading ? 'LOADING GROAN…' : '🎤 ANOTHER ONE'}
                </button>
              </Magnet>
              <button className="ghost-btn" onClick={() => void copy()}>{copied ? '✅ Copied!' : '📋 Copy'}</button>
              <button className="ghost-btn" onClick={() => void share()}>↗ Share</button>
            </div>
            <p className="hint">Press <kbd>Space</kbd> or <kbd>N</kbd> for another · <kbd>C</kbd> to copy</p>
          </SpotlightCard>

          <form className="search" onSubmit={search}>
            <label htmlFor="search">Search the vault</label>
            <div className="search-row">
              <input id="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="e.g. cheese, pirate, Monday…" />
              <button type="submit" disabled={loading}>Search</button>
            </div>
          </form>
          {results.length > 0 && (
            <ul className="results">
              {results.map((r) => (
                <li key={r.id}><button onClick={() => setJoke(r)}>{r.joke}</button></li>
              ))}
            </ul>
          )}

          {history.length > 0 && (
            <section className="history" aria-label="Previous groans">
              <h2>Hall of previous groans</h2>
              <ul>{history.map((h, i) => <li key={`${h.id}-${i}`}>{h.joke}</li>)}</ul>
            </section>
          )}

          <footer>
            Jokes by <a href="https://icanhazdadjoke.com">icanhazdadjoke</a> · Visual chaos by{' '}
            <a href="https://reactbits.dev">React Bits</a> · npm package{' '}
            <code>@hum2a/dadjoke</code> lives in <code>packages/dadjoke</code>
          </footer>
        </main>

        <div className="marquee bottom" aria-hidden="true"><span>{MARQUEE.repeat(3)}</span></div>
      </div>
    </ClickSpark>
  );
}

import { describe, expect, it, vi } from 'vitest';
import { runCli } from '../src/cli.js';
import { FALLBACK_JOKES } from '../src/index.js';

function io() {
  const log = vi.fn();
  const error = vi.fn();
  return { log, error, lines: () => log.mock.calls.map((call) => String(call[0])) };
}

describe('CLI', () => {
  it('prints help and exits 0', async () => {
    const streams = io();
    const code = await runCli(['--help'], streams);
    expect(code).toBe(0);
    expect(streams.lines().join('\n')).toMatch(/npx @hum2a\/dadjoke/);
  });

  it('prints an offline joke as plain text', async () => {
    const streams = io();
    const code = await runCli(['--offline'], streams);
    expect(code).toBe(0);
    expect(FALLBACK_JOKES.map((joke) => joke.joke)).toContain(streams.lines()[0]);
  });

  it('prints several jokes as JSON', async () => {
    const streams = io();
    const code = await runCli(['--offline', '--json', '--count', '2'], streams);
    expect(code).toBe(0);
    const parsed = JSON.parse(streams.lines().join('\n')) as { joke: string }[];
    expect(parsed).toHaveLength(2);
    expect(parsed[0]?.joke).toEqual(expect.any(String));
  });

  it('searches and prints matching jokes', async () => {
    const streams = io();
    const code = await runCli(['--offline', '--search', 'bagel'], streams);
    expect(code).toBe(0);
    expect(streams.lines()[0]).toMatch(/bagels/);
  });

  it('emits a search payload as JSON', async () => {
    const streams = io();
    const code = await runCli(['--offline', '--search', 'no-such-joke-term', '--json'], streams);
    expect(code).toBe(0);
    const parsed = JSON.parse(streams.lines().join('\n')) as { total_jokes: number; results: unknown[] };
    expect(parsed.total_jokes).toBe(0);
    expect(parsed.results).toEqual([]);
  });

  it('rejects a bad count', async () => {
    const streams = io();
    const code = await runCli(['--count', '0'], streams);
    expect(code).toBe(1);
    expect(streams.error).toHaveBeenCalled();
  });

  it('rejects unknown flags', async () => {
    const streams = io();
    const code = await runCli(['--nope'], streams);
    expect(code).toBe(1);
  });
});

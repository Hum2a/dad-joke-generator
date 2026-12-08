import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import dadjoke from './index.js';
import type { DadjokeOptions, Joke, SearchPage } from './types.js';

export interface CliIo {
  log: (message: string) => void;
  error: (message: string) => void;
}

const HELP = `@hum2a/dadjoke — a dad joke, on demand

Usage:
  npx @hum2a/dadjoke [options]

Options:
  --search <term>   Search icanhazdadjoke (falls back to the offline list)
  --count <n>       How many jokes to print (default 1, max 20)
  --json            Print JSON instead of plain text
  --offline         Skip the network and use the built-in jokes
  -h, --help        Show this help
`;

export async function runCli(argv: string[], io: CliIo = consoleIo(), options: DadjokeOptions = {}): Promise<number> {
  let values: {
    search?: string;
    json?: boolean;
    count?: string;
    offline?: boolean;
    help?: boolean;
  };

  try {
    const parsed = parseArgs({
      args: argv,
      options: {
        search: { type: 'string' },
        json: { type: 'boolean', default: false },
        count: { type: 'string' },
        offline: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
      strict: true,
      allowPositionals: false,
    });
    values = parsed.values;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not parse arguments';
    io.error(message);
    io.error('Try `npx @hum2a/dadjoke --help`.');
    return 1;
  }

  if (values.help) {
    io.log(HELP.trimEnd());
    return 0;
  }

  const count = parseCount(values.count);
  if (count instanceof Error) {
    io.error(count.message);
    return 1;
  }

  const requestOptions: DadjokeOptions = {
    ...options,
    offline: values.offline || options.offline,
  };

  try {
    if (values.search !== undefined) {
      const page = await dadjoke.search(values.search, {
        ...requestOptions,
        limit: count,
        page: 1,
      });
      writeSearch(page, Boolean(values.json), io);
      return 0;
    }

    const jokes: Joke[] = [];
    for (let index = 0; index < count; index += 1) {
      jokes.push(await dadjoke(requestOptions));
    }
    writeJokes(jokes, Boolean(values.json), io);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Something went wrong fetching a joke';
    io.error(message);
    return 1;
  }
}

function parseCount(raw: string | undefined): number | Error {
  if (raw === undefined) return 1;
  if (!/^\d+$/.test(raw)) {
    return new Error(`--count expects a whole number, received "${raw}"`);
  }
  const count = Number(raw);
  if (count < 1 || count > 20) {
    return new Error('--count must be between 1 and 20');
  }
  return count;
}

function writeJokes(jokes: Joke[], asJson: boolean, io: CliIo): void {
  if (asJson) {
    io.log(JSON.stringify(jokes.length === 1 ? jokes[0] : jokes, null, 2));
    return;
  }
  for (const joke of jokes) {
    io.log(joke.joke);
  }
}

function writeSearch(page: SearchPage, asJson: boolean, io: CliIo): void {
  if (asJson) {
    io.log(
      JSON.stringify(
        {
          search_term: page.search_term,
          total_jokes: page.total_jokes,
          results: page.results,
        },
        null,
        2,
      ),
    );
    return;
  }
  if (page.results.length === 0) {
    io.log(`No jokes matched "${page.search_term}".`);
    return;
  }
  for (const joke of page.results) {
    io.log(joke.joke);
  }
}

function consoleIo(): CliIo {
  return {
    log: (message) => console.log(message),
    error: (message) => console.error(message),
  };
}

const invokedDirectly = Boolean(
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href,
);

if (invokedDirectly) {
  runCli(process.argv.slice(2)).then((code) => {
    if (code !== 0) process.exitCode = code;
  });
}

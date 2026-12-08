# @hum2a/dadjoke

[![npm version](https://img.shields.io/npm/v/@hum2a/dadjoke)](https://www.npmjs.com/package/@hum2a/dadjoke)
[![license](https://img.shields.io/npm/l/@hum2a/dadjoke)](./LICENSE)
[![CI](https://github.com/Hum2a/dad-joke-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/Hum2a/dad-joke-generator/actions/workflows/ci.yml)
[![node](https://img.shields.io/node/v/@hum2a/dadjoke)](https://nodejs.org)

A small dad-joke client in the spirit of [bombaclart.js](https://www.npmjs.com/package/bombaclart.js): typed, zero runtime dependencies, and happy in the browser, in Node, and in a terminal.

Jokes come from the [icanhazdadjoke API](https://icanhazdadjoke.com/api). Every request sends `Accept: application/json` and a `User-Agent` that names this package. If the network fails, or you pass `{ offline: true }`, the package serves a built-in list instead.

Requires Node.js 18 or newer (global `fetch`). Nothing to install at runtime.

## Install

```bash
npm install @hum2a/dadjoke
```

## Usage

```js
import dadjoke from '@hum2a/dadjoke';

const joke = await dadjoke();
console.log(joke.joke);

const page = await dadjoke.search('hipster');
console.log(page.results);

const one = await dadjoke.byId('0189hNRf2g');

const local = await dadjoke({ offline: true });
```

CommonJS works the same way:

```js
const dadjoke = require('@hum2a/dadjoke').default;
// or: const { dadjoke } = require('@hum2a/dadjoke');
```

### API

| Call | Returns |
| --- | --- |
| `dadjoke(options?)` | `Promise<{ id: string, joke: string }>` — a random joke |
| `dadjoke.search(term, options?)` | `Promise<SearchPage>` — `{ results, total_jokes, search_term, ... }` |
| `dadjoke.byId(id, options?)` | `Promise<{ id: string, joke: string }>` |

`options`:

- `offline` — skip the network and use the built-in list.
- `fetch` — a custom `fetch` (handy in tests).
- `signal` — an `AbortSignal`. An aborted request is not replaced with a fallback joke.
- `page` and `limit` — search only. `limit` is clamped to 1–30. The API default limit is 20.

`dadjoke.byId` falls back to the offline list only when that id exists there. An unknown id still rejects if the API cannot be reached.

## CLI

```bash
npx @hum2a/dadjoke
npx @hum2a/dadjoke --search hipster
npx @hum2a/dadjoke --count 3
npx @hum2a/dadjoke --json
npx @hum2a/dadjoke --offline
```

| Flag | What it does |
| --- | --- |
| `--search <term>` | Search, then print the matches |
| `--count <n>` | How many jokes (1–20). With `--search`, this is the page size |
| `--json` | Print JSON instead of plain text |
| `--offline` | Use the built-in list |
| `-h`, `--help` | Show help |

## Publishing

This package is not published from a laptop token in CI. [`.github/workflows/release.yml`](../../.github/workflows/release.yml) publishes with [npm trusted publishing](https://docs.npmjs.com/trusted-publishers) (OIDC, `--provenance --access public`) when a GitHub Release is published. Do not add an `NPM_TOKEN`.

npm only shows the Trusted Publisher form after the package exists, so the **first** publish is local. Later releases go through GitHub.

```bash
cd packages/dadjoke
npm ci
npm run build
npm login
npm publish --access public --provenance
```

Then on npmjs.com open **@hum2a/dadjoke → Settings → Trusted Publisher → GitHub Actions** and set:

- Organization or user: `Hum2a`
- Repository: `dad-joke-generator`
- Workflow filename: `release.yml`
- Environment name: leave empty

For every later version, bump `version` in `packages/dadjoke/package.json`, merge to `master`, and publish a GitHub Release whose tag matches that version (for example `v0.2.0`). The release workflow checks out that commit and runs:

```bash
npm publish --access public --provenance
```

## License

[MIT](./LICENSE) © Humza Butt

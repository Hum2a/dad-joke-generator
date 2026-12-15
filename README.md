# Dad Joke Generator

An absolutely unhinged React + Vite dad joke machine (DAD JOKE OVERDRIVE), live at https://dadjokes.humza.website. Visual chaos from React Bits (Aurora, Particles, SplitText, BlurText, Magnet, ClickSpark, SpotlightCard, GradientText, ShinyText — see src/components/react-bits/NOTICE.md). Jokes from icanhazdadjoke with search, history, copy/share and keyboard controls (Space/N/C). The @hum2a/dadjoke npm package in packages/dadjoke is unchanged.

<p align="center">
  <img src="public/file.png" alt="Dad Joke Generator logo: a cartoon dad in glasses and a striped tie" width="280">
</p>

<p align="center">
  <a href="https://github.com/Hum2a/dad-joke-generator/actions/workflows/ci.yml"><img src="https://github.com/Hum2a/dad-joke-generator/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-yellow.svg" alt="MIT License"></a>
  <a href="https://reactbits.dev/"><img src="https://img.shields.io/badge/React_Bits-ec4899.svg" alt="React Bits"></a>
</p>

## Contents

- [About](#about)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Releasing](#releasing)
- [Contributing](#contributing)
- [Licence](#licence)
- [Contact](#contact)

## About

Open the app and you get a starter joke. **Tell Me Another One!** asks the [icanhazdadjoke](https://icanhazdadjoke.com/api) API for a new one and shows it on a single card. If the request fails, the card shows a short fallback line instead of an empty page.

The screen you see is the application template (`app/templates/application.hbs`), driven by `app/controllers/application.js`. A `jokes` route also fetches a joke, but the application template does not render an `{{outlet}}`, so that route is not part of the page visitors use.

The joke text needs a network call. There is no offline cache.

## Features

- A joke on first load, then a new one on each click
- A loading label while the request is in flight
- A friendly message when the API cannot be reached
- A responsive card layout, logo, and Poppins type
- Favicons, a web app manifest, and basic Open Graph tags in `app/index.html`
- GitHub Actions for lint, tests, and a production build

## Tech stack

- [Ember.js](https://reactbits.dev/) 6 (Octane) and Ember CLI 6
- [icanhazdadjoke API](https://icanhazdadjoke.com/api) (`Accept: application/json`)
- QUnit and ember-qunit
- ESLint, ember-template-lint, Stylelint, and Prettier
- GitHub Actions and the `gh-pages` branch for static hosting

## Getting started

### Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 18 or newer (`engines` in `package.json`)
- npm (included with Node.js)

Ember CLI is a local dev dependency. You do not need a global install.

### Install

```bash
git clone https://github.com/Hum2a/dad-joke-generator.git
cd dad-joke-generator
npm install
```

### Environment variables

None. The browser calls `https://icanhazdadjoke.com/` directly. Do not put API keys in this repo; this app does not use any.

### Run

```bash
npm start
```

Then open [http://localhost:4200](http://localhost:4200).

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Development server with live reload (`ember serve`) |
| `npm test` | Lint and the QUnit suite together |
| `npm run test:ember` | Ember tests only |
| `npm run test:ember -- --server` | Tests in the browser, re-run on change |
| `npm run lint` | JavaScript, templates, and CSS |
| `npm run lint:fix` | Apply automatic lint fixes |
| `npm run build` | Production build written to `dist/` |
| `npm run deploy` | Production build, then publish `dist/` to the `gh-pages` branch |

`npm test` is what CI runs for the test job, and it includes lint. A lint failure fails the suite.

## Project structure

```text
app/
  controllers/application.js   Joke text, loading flag, fetch action
  routes/jokes.js              Extra route that also fetches a joke
  templates/application.hbs    Header, joke card, and footer
  styles/app.css               Layout and colour variables
  index.html                   Title, meta tags, favicons
config/                        Ember environment and browser targets
public/                        Logo, favicons, manifest, robots.txt
tests/                         QUnit route test and test harness
.github/workflows/             CI and GitHub Pages deploy
```

## Deployment

The site at https://dadjokes.humza.website is deployed by [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) (Cloudflare Workers static assets, configured in `wrangler.jsonc`). It runs automatically on pushes to `master` that touch the app, and can be activated any time — this is the way agents should deploy, no local Wrangler auth needed:

```bash
gh workflow run deploy.yml --repo Hum2a/dad-joke-generator
gh run watch --repo Hum2a/dad-joke-generator
```

or use **Actions → Deploy → Run workflow** in GitHub. The workflow installs, lints, tests, builds, runs `wrangler deploy`, then smoke-checks that the live page serves the current build.

One-time setup (repo owner): add repository secrets `CLOUDFLARE_API_TOKEN` (Workers edit permission) and `CLOUDFLARE_ACCOUNT_ID` in **Settings → Secrets and variables → Actions**. Until they exist the workflow fails at the secret check with a clear message, after build/test pass. Never put these values in chat, commits or issues.

Local fallback for someone with Wrangler auth: `npm run deploy:cloudflare`.

## Releasing

`@hum2a/dadjoke` (in `packages/dadjoke`) is published by [`.github/workflows/release.yml`](.github/workflows/release.yml). From the **Actions** tab, run **Release**, pick a bump (`patch`, `minor`, or `major`; `patch` is the default), and leave **dry run** off. The workflow installs, tests, typechecks, builds, bumps the package version, publishes to npm, pushes the version commit and tag to `master`, and opens a GitHub Release with generated notes. Turn **dry run** on to do all of that except the npm publish, the git push, and the GitHub Release.

One-time setup on npmjs.com: open **@hum2a/dadjoke → Settings → Trusted publisher → GitHub Actions** and set owner `Hum2a`, repository `dad-joke-generator`, workflow filename `release.yml`, and no environment. The package is already on npm (`0.1.0`), so that form is available. If the `NPM_TOKEN` repository secret exists, the workflow uses it until trusted publishing is configured.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before you open one. This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).

Questions about using the app belong in [SUPPORT.md](SUPPORT.md). Security reports belong in [SECURITY.md](SECURITY.md). Release notes are in [CHANGELOG.md](CHANGELOG.md).

## Licence

MIT. See [LICENSE](LICENSE).

## Contact

[Humza Butt](https://github.com/Hum2a) — [Hum2a/dad-joke-generator](https://github.com/Hum2a/dad-joke-generator).

Joke text is provided by [icanhazdadjoke.com](https://icanhazdadjoke.com/).

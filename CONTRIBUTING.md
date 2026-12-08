# Contributing to Dad Joke Generator

Thanks for helping. This is a small Ember app, so a focused change is easier to review than a wide one.

## Code of Conduct

Participation is covered by the [Contributor Covenant](CODE_OF_CONDUCT.md).

## Reporting bugs and ideas

- Bugs: use the bug report template and include steps, what you expected, and the browser.
- Ideas: use the feature request template.
- Security issues: follow [SECURITY.md](SECURITY.md). Do not file a public issue for a vulnerability.
- How to run the app: see [SUPPORT.md](SUPPORT.md) and the README.

## Pull requests

1. Fork [Hum2a/dad-joke-generator](https://github.com/Hum2a/dad-joke-generator) and clone your fork.
2. Create a branch from `master`: `git checkout -b feature/short-name`.
3. Install and run the app (see the README). Node.js 18 or newer is required.
4. Make the change. Match the style already in the file you touch.
5. Run `npm test` (lint and QUnit). Fix failures before you push.
6. Open a pull request against `master` and fill in the pull request template.

Keep pull requests limited to one change. UI work should say what a visitor sees before and after.

## Development notes

- `npm start` serves the app at http://localhost:4200.
- `npm run lint:fix` can clean many style issues. Re-run `npm test` afterwards.
- The page visitors use is `app/templates/application.hbs` and `app/controllers/application.js`. The `jokes` route is not shown, because the application template has no `{{outlet}}`.
- There are no environment variables and no secrets to configure.

By contributing, you agree that your work is licensed under the [MIT License](LICENSE).

# Security policy

Dad Joke Generator is a static Ember app. It does not store accounts, passwords, or joke history. The only network call is a browser request to `https://icanhazdadjoke.com/`.

## Supported versions

| Version | Supported |
| --- | --- |
| `master` | Yes |
| Older commits | No |

There are no tagged releases. Fixes land on `master`.

## Reporting a vulnerability

Please do not open a public issue for a security report.

Use [Report a vulnerability](https://github.com/Hum2a/dad-joke-generator/security/advisories/new) on GitHub so the report stays private. If you cannot use that form, contact [Humza Butt](https://github.com/Hum2a) through GitHub.

Include what you found, how to reproduce it, and the effect you observed. A maintainer will reply as soon as practical, usually within a few days, and will say whether the report is accepted and how a fix will ship.

## Out of scope

- The icanhazdadjoke API itself. Report those issues to that service.
- Missing security headers on a fork you host yourself.
- Social-engineering attempts against maintainers.

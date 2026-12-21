# Contributing

Small, focused changes with reproducible examples are welcome. Use the bundled speaker or artwork you own and can license under MIT.

1. Work from a full Git checkout with Node.js 22.13+.
2. Run `npm start` and exercise the edited workflow at [127.0.0.1:4310](http://127.0.0.1:4310/). Keep the default experience usable offline.
3. Add tests for changed logic. Keep interface text and both READMEs aligned in English and Simplified Chinese.
4. Run `npm test`, `npm run audit:repo` and `git diff --check`. Review every staged file, including binary assets. The preflight flags personal addresses. Configure a GitHub noreply address for public commits.
5. Describe what changed and what you verified. For visual changes, compare desktop and narrow mobile layouts. Remove customer data, local paths and credentials from examples and screenshots.

Never include service credentials, private datasets, commercial configuration, payment or account data. See [security reporting](SECURITY.md) and [development](docs/development.md).

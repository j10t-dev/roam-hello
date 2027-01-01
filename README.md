# Hello

Gives agents one tool that returns a fixed greeting, to prove the plugin build loop.

Agents call it from a script as `tools.hello__greet({})`, which answers `"hello from j10t"`.

## Develop

```sh
npm install --ignore-scripts
npm run format
npm run check
npm test
git config core.hooksPath scripts/hooks   # once: a push then runs the check and the tests, and stops if one fails
```

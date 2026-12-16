# Repository maintenance

## Source and generated files

- Keep React components, styles and tests in `src/`, public static assets in `public/`, guide sources in `dsa/`, and build tooling in `scripts/`.
- Keep generated `build/`, dependencies, caches, logs, local environment files and OS metadata out of `main`. Preserve the generated deployment on `gh-pages`; it is not an editable source branch.
- Do not remove public assets or change routes without explicit approval. Keep package-lock.json tracked and update it when changing dependencies.
- Keep the root README and the relevant feature README current in the same change as a move, new script, dependency, command or deployment change.

## Formatting and code

Use the repository's EditorConfig, Prettier and ESLint settings. Format source with `npm run format` and check with `npm run format:check`. For small changes, format only changed source files with `npx prettier --write path/to/file`. The custom DSA lesson Markdown is intentionally excluded from Prettier: follow [DSA authoring rules](dsa/AGENTS.md) and its notation tests.

Use small purpose-specific modules with clear names. Keep changes that alter functionality separate from formatting-only changes. Preserve import paths, CLI contracts, generated HTML semantics, source content and styling in organisation-only changes. Do not make unrelated dependency upgrades.

## Checks

Use Node 22 from `.nvmrc`. Run `npm ci`, `npx playwright install chromium`, and `npm run verify` before publication. The full deploy command runs verification automatically. For focused DSA work, run `npm run test:dsa` and `npm run build:dsa`. The eligible Markdown-only main publishing route with unchanged executable fences uses a lightweight guide build and link/asset validation instead of full CI. Full CI can reuse successful executable results only when the complete generated program, harness and toolchain match; local and scheduled verification execute all examples. Use full verification for code, executable example and interactive behaviour changes; see [DSA publishing](dsa/README.md#fast-publishing). See the [root README](README.md) for prerequisites and deployment. Report any checks that could not run.

Formatting and zero-warning lint checks are mandatory in CI. Add or update browser coverage for changed routes, interactive behaviour and responsive layouts. Review screenshot baselines before committing them; never automatically accept visual changes. Keep fixture content in build-ci and never deploy it. Do not use blanket lint suppression to conceal problems. Prefer accessible Testing Library queries and a single assertion per retry callback. Use narrowly scoped, documented exceptions only for intentional source-level or DOM-structure assertions (such as a scroll target ID or a theme wrapper). Keep URL sanitisation checks for control characters intact.

Review weekly dependency audit artifacts and Dependabot PRs before merging. Keep the lockfile current, avoid forced audit fixes, and separate infrastructure upgrades from functionality changes.

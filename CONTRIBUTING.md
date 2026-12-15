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

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test -- --watch=false`, and `npm run build` before full publication. For DSA-only changes, run `npm run test:dsa` and `npm run build:dsa`. See the [root README](README.md) for prerequisites and deployment. Report any checks that could not run.

The formatter and lint checks are opt-in during the initial cleanup; existing source may need a formatting pass before the repository-wide check is clean. Do not use blanket lint suppression to conceal problems. Prefer accessible Testing Library queries and a single assertion per retry callback. Use narrowly scoped, documented exceptions only for intentional source-level or DOM-structure assertions (such as a scroll target ID or a theme wrapper). Keep URL sanitisation checks for control characters intact.

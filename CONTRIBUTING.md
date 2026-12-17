# Repository maintenance

## Source and generated files

- Keep React components, styles and tests in `src/`, public static assets in `public/`, guide sources in `dsa/`, and build tooling in `scripts/`.
- Keep generated `build/`, dependencies, caches, logs, local environment files and OS metadata out of `main`. Preserve the generated deployment on `gh-pages`; it is not an editable source branch.
- Do not remove public assets or change routes without explicit approval. Keep package-lock.json tracked and update it when changing dependencies.
- Keep the root README and the relevant feature README current in the same change as a move, new script, dependency, command or deployment change.

## Direct-to-main workflow

The repository has one developer. For authorised changes, work from the latest `main`, review the diff, run the pinned formatter on changed supported files and relevant local checks where available, then commit and push normally to `main`. Pull requests are optional and used only when requested; dependency update PRs remain reviewable. Do not force-push. API-based agents must protect the ref update with the expected previous SHA.

GitHub Actions chooses the applicable verification route and publishes only the DSA Guide after successful quality checks. Full runs on main retain production smoke and warm-cache verification previously performed on PRs. A failure leaves the source commit on main and the published guide unchanged; investigate the failed run and push a fix, or revert explicitly. Do not bypass CI or publish generated files directly. Agents may finish after submission with the commit and available workflow status; no merge or deployment monitoring task is needed. The existing weekly uncached verification stays in place. Portfolio and CMS deployment remain separate.

## Formatting and code

Use the repository's EditorConfig, pinned Prettier and ESLint settings. Install locked dependencies with `npm ci`, then enable the tracked Git hook once per clone with `npm run hooks:install`. This explicitly sets the repository's local `core.hooksPath` to `.githooks`; if you already use custom hooks, integrate the pre-commit command there instead of replacing them.

Stage your changes normally. The pre-commit hook runs `npm run format:staged`: `lint-staged` passes only staged supported files to `npx --no-install prettier --write`, re-stages the formatted versions, and preserves unstaged changes. Formatting failure blocks the commit. The hook does not run the full build, tests or lint suite. To format staged files manually before a commit, run `npm run format:staged` and review `git diff --cached`.

Agents must also run `npx --no-install prettier --write path/to/changed-file` on every changed supported file before committing, followed by `npm run format:check`, even if using a GitHub API instead of local Git. Use the actual paths; never hand-format to guess the formatter output. If the pinned formatter cannot run, report the blocker. `npm run format` remains available for intentional repository-wide formatting. CI checks formatting without creating or pushing commits. The custom DSA lesson Markdown is intentionally excluded from Prettier: follow [DSA authoring rules](dsa/AGENTS.md) and its notation tests.

Use small purpose-specific modules with clear names. Keep changes that alter functionality separate from formatting-only changes. Preserve import paths, CLI contracts, generated HTML semantics, source content and styling in organisation-only changes. Do not make unrelated dependency upgrades.

## Checks

Use Node 22 from `.nvmrc`. For local full verification or manual publication, run `npm ci`, `npx playwright install chromium`, and `npm run verify`. Direct main pushes rely on GitHub Actions for the publication gate; report any local checks not run. The full deploy command runs all verification stages automatically, reuses successful unchanged executable checks and builds production separately from the browser fixture. Use `DSA_EXECUTABLE_FULL=1 npm run deploy` for a full executable rerun. For focused DSA work, run `npm run test:dsa` and `npm run build:dsa`. Eligible documentation-only changes skip builds; eligible lesson Markdown changes on PRs and main use guide rendering, structure, notation and link/asset validation, plus targeted executable tests when needed. Use full verification for renderer, application, test infrastructure and interactive behaviour changes; see [DSA publishing](dsa/README.md#fast-publishing). See the [root README](README.md) for prerequisites and deployment. Report any checks that could not run.

Formatting and zero-warning lint checks are mandatory in CI. Add or update browser coverage for changed routes, interactive behaviour and responsive layouts. Review screenshot baselines before committing them; never automatically accept visual changes. Keep fixture content in build-ci; only the independently validated DSA Guide subtree may be published automatically, never the fixture portfolio or blog. Do not use blanket lint suppression to conceal problems. Prefer accessible Testing Library queries and a single assertion per retry callback. Use narrowly scoped, documented exceptions only for intentional source-level or DOM-structure assertions (such as a scroll target ID or a theme wrapper). Keep URL sanitisation checks for control characters intact.

Review weekly dependency audit artifacts and Dependabot PRs before merging. Keep the lockfile current, avoid forced audit fixes, and separate infrastructure upgrades from functionality changes.

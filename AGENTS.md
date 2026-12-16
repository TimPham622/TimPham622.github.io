# Repository instructions

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [root README](README.md) before editing. For guide work also follow [dsa/AGENTS.md](dsa/AGENTS.md).

- Keep source and generated output separate; never commit build output or local secrets to main.
- Before committing any change, run the repository-pinned Prettier on **every changed file in the `format:check` scope**, including new supported files: install locked dependencies with `npm ci` if needed, then run `npx --no-install prettier --write <changed-file-paths>` (pass actual paths, not the placeholder) and `npm run format:check`. Review the formatting diff and stage the formatted files before creating the commit. Never approximate Prettier output manually or use a global formatter.
- The local pre-commit hook runs `npm run format:staged` through `lint-staged` after one-time setup with `npm run hooks:install`. The hook is a safeguard, not a substitute for the explicit agent formatting step. Agents committing via an API must obtain actual pinned formatter output in a terminal or read-only verification environment before committing supported files; if that is unavailable, disclose the blocker instead of claiming formatting passed or pushing speculative formatting fixes. CI only checks formatting and never rewrites branches.
- Respect `.prettierignore` and the existing source-file scope: custom DSA lesson Markdown, reviewed media/templates, generated output and the lockfile are not autoformatted. Follow the shared lint configuration. Keep code modular and use descriptive names.
- Preserve public routes and behaviour for formatting-only changes.
- Update documentation, relevant npm commands, workflow path filters and tests whenever the directory structure or development process changes.
- Run `npm run verify` before code publication and disclose unrun checks. Eligible documentation and lesson Markdown changes use the documented focused gate on PRs and main, including affected executable checks when appropriate; use full verification for mixed source, test infrastructure and uncertain changes. Keep browser tests deterministic, update coverage for changed routes and interactions, and review visual baselines before accepting them.
- Use Node 22, keep dependency updates reviewable, and never publish `build-ci/` fixture output.

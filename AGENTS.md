# Repository instructions

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [root README](README.md) before editing. For guide work also follow [dsa/AGENTS.md](dsa/AGENTS.md).

- Keep source and generated output separate; never commit build output or local secrets to main.
- Follow the shared formatter and lint configuration. Keep code modular and use descriptive names.
- Preserve public routes and behaviour for formatting-only changes.
- Update documentation, relevant npm commands, workflow path filters and tests whenever the directory structure or development process changes.
- Run `npm run verify` before publication and disclose unrun checks. Keep browser tests deterministic, update coverage for changed routes and interactions, and review visual baselines before accepting them.
- Use Node 22, keep dependency updates reviewable, and never publish `build-ci/` fixture output.

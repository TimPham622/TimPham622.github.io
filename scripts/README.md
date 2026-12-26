# Build scripts

The top-level entry points are stable: external CMS workflows and npm scripts may invoke them directly.

| File | Responsibility |
| --- | --- |
| `build-dsa.mjs` | Discover Markdown, render lessons and publish guide assets |
| `dsa/context.mjs` | Verify and publish contextual photographs |
| `dsa/tikz.mjs` | Compile technical diagrams with TeX and Poppler |
| `dsa/diagram-cache.mjs` | Resolve the shared cache directory and verify, reuse and atomically store compiled TikZ outputs |
| `dsa/publish-scope.mjs` | Classify verified-base diffs for documentation, guide, executable or full checks |
| `dsa/validate-guide.mjs` | Check generated guide-local routes, anchors and assets |
| `sync-blog.mjs` | Generate static blog pages from the CMS feed |
| `check-production-build.mjs` | Verify the production build paths, HTML assets, article route and TMDB legacy variable compatibility in PR CI |
| `shared/sitemap-xml.mjs` | XML escaping, dates and sitemap generation |
| `system-implementations.test.mjs` | Compile and execute the C++17 and Python examples in Building small systems |
| `*.test.mjs` | Node integration and regression tests |

Full-guide integration tests and CLI builds share the configured diagram cache (default `.cache/dsa-diagrams/`); low-level `buildGuide()` calls remain uncached unless a cache is explicitly supplied. Keep isolated cold-compile and corruption tests independent of the shared cache.

The bulk curriculum and integrated chapter example tests use two concurrent Node subtests with separate temporary directories. Each example still compiles C++17 with the existing flags and runs both language implementations; the parent verifies the expected example count and awaits every subtest. Keep this concurrency bounded to avoid overloading CI runners.

Keep orchestration at the entry points and reusable helpers in feature-specific directories. Preserve CLI options, public URLs and cross-repository entry points. Run the relevant tests before publishing. Do not commit generated output.

CI caches successful executable checks by complete generated source (including harnesses), flags, timeout and toolchain. Only main saves records after verification. Local tests, manual CI and weekly scheduled CI run all examples; ordinary CI reuses matching records. No binaries are cached.

The executable cache archive namespace uses the runner platform, an explicit executable toolchain epoch and the executable-cache helper hash, rather than the complete workflow or test files. Each standalone generated program retains its own source, flags, timeout and toolchain fingerprint. Bump `DSA_EXECUTABLE_TOOLCHAIN` when execution settings change outside the helper. The v2 namespace requires a one-time cold seed; only successful main runs save records.

Test behaviour, stable routes, source policies, executable examples and generated assets rather than exact editorial prose or literal CSS declarations. Keep deterministic rendering fixtures, accessible labels, navigation and reviewed visual baselines. Use browser geometry for layout behaviour and editorial review for teaching clarity and visual design.

Local `npm run deploy` uses `predeploy.mjs`: static checks and Node/React tests run in two lanes; then the isolated fixture build runs before browser tests and production assembly in two lanes. Reuse only the freshly built guide subtree, never fixture React or blog output. Validate guide links and assets before publication. The local executable cache has a separate namespace derived from the cache helper, OS release and relevant environment variables. The existing per-program key protects changed source, harness, flags and toolchain. Set `DSA_EXECUTABLE_FULL=1` for a full rerun, or `DSA_EXECUTABLE_CACHE=off` to disable reuse. Standalone verification and CI are unchanged.

The tracked `.githooks/pre-commit` runs `npm run format:staged` using the locked `lint-staged` and Prettier versions. Its file globs mirror `npm run format:check`; update both together when adding a supported source type. It does not run build or deployment tasks. See [maintenance instructions](../CONTRIBUTING.md) for one-time setup and the required explicit agent formatting step.

Linked LeetCode problems use `leetcode-solutions.test.mjs` and `dsa/leetcode-harnesses.json`. The runner discovers solution blocks from the guide and matches them to fixtures by official problem slug, rejects missing or orphaned harnesses, and assembles the displayed C++ and Python with the test-only prefix and suffix in a temporary directory. The test-only prefixes also supply the standard C++ header and namespace declaration and Python imports omitted from displayed LeetCode solutions. All existing LeetCode assertions belong in these fixtures; never copy implementations into them. Standalone teaching examples keep their own runnable programs. The executable cache fingerprints the complete assembled source, including the harness, so changes to a fixture trigger the relevant checks. Run `node --test scripts/leetcode-solutions.test.mjs` for focused verification.

`dsa/run-markdown-checks.mjs` runs the existing guide integration and notation checks, plus affected executable suites from the classifier's plan. The classifier explicitly maps existing standalone lesson suites and discovers changed LeetCode slugs. Unknown or ambiguous changes fall back to full CI; keep the mapping and regression tests current when adding new executable lessons. The full weekly/manual gate remains unchanged.

DSA example tests use `scripts/dsa/example-tests.mjs` to combine adjacent implementation and hidden test/continuation fences. The renderer omits hidden segments; executable checks and publication-scope classification reconstruct the entire program. See [hidden implementation tests](../dsa/README.md#hidden-implementation-tests).

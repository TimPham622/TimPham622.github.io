# Build scripts

The top-level entry points are stable: external CMS workflows and npm scripts may invoke them directly.

| File | Responsibility |
| --- | --- |
| `build-dsa.mjs` | Discover Markdown, render lessons and publish guide assets |
| `dsa/context.mjs` | Verify and publish contextual photographs |
| `dsa/tikz.mjs` | Compile technical diagrams with TeX and Poppler |
| `dsa/diagram-cache.mjs` | Resolve the shared cache directory and verify, reuse and atomically store compiled TikZ outputs |
| `dsa/publish-scope.mjs` | Classify changed paths and executable fences for fast publishing |
| `dsa/executable-cache.mjs` | Verify complete C++17/Python programs and reuse trusted, fingerprinted success records in CI |
| `dsa/validate-guide.mjs` | Check generated guide-local routes, anchors and assets |
| `sync-blog.mjs` | Generate static blog pages from the CMS feed |
| `check-production-build.mjs` | Verify the production build paths, HTML assets, article route and TMDB legacy variable compatibility in PR CI |
| `shared/sitemap-xml.mjs` | XML escaping, dates and sitemap generation |
| `system-implementations.test.mjs` | Compile and execute the C++17 and Python examples in Building small systems |
| `*.test.mjs` | Node integration and regression tests |

Full-guide integration tests and CLI builds share the configured diagram cache (default `.cache/dsa-diagrams/`); low-level `buildGuide()` calls remain uncached unless a cache is explicitly supplied. Keep isolated cold-compile and corruption tests independent of the shared cache.

The bulk curriculum and integrated chapter example tests use two concurrent Node subtests with separate temporary directories. Each uncached example still compiles C++17 with the existing flags and runs both language implementations; the parent verifies the expected example count and awaits every subtest. Keep this concurrency bounded to avoid overloading CI runners.

The executable cache is distinct from the TikZ cache. Full local verification is uncached by default. CI checks source, assertions, flags, timeouts and toolchain/harness fingerprint for each language, logs `executed` or `cached`, and stores only success markers, not binaries. Keep all structural assertions outside cache decisions. Do not use untrusted execution caches.

Keep orchestration at the entry points and reusable helpers in feature-specific directories. Preserve CLI options, public URLs and cross-repository entry points. Run the relevant tests before publishing. Do not commit generated output.

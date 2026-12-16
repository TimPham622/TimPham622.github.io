# Build scripts

The top-level entry points are stable: external CMS workflows and npm scripts may invoke them directly.

| File | Responsibility |
| --- | --- |
| `build-dsa.mjs` | Discover Markdown, render lessons and publish guide assets |
| `dsa/context.mjs` | Verify and publish contextual photographs |
| `dsa/tikz.mjs` | Compile technical diagrams with TeX and Poppler |
| `dsa/diagram-cache.mjs` | Verify, reuse and atomically store compiled TikZ outputs |
| `dsa/publish-scope.mjs` | Classify changed paths for fast publishing |
| `dsa/validate-guide.mjs` | Check generated guide-local routes, anchors and assets |
| `sync-blog.mjs` | Generate static blog pages from the CMS feed |
| `check-production-build.mjs` | Verify the production build paths, HTML assets, article route and TMDB legacy variable compatibility in PR CI |
| `shared/sitemap-xml.mjs` | XML escaping, dates and sitemap generation |
| `system-implementations.test.mjs` | Compile and execute the C++17 and Python examples in Building small systems |
| `*.test.mjs` | Node integration and regression tests |

Keep orchestration at the entry points and reusable helpers in feature-specific directories. Preserve CLI options, public URLs and cross-repository entry points. Run the relevant tests before publishing. Do not commit generated output.

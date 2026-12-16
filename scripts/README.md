# Build scripts

The top-level entry points are stable: external CMS workflows and npm scripts may invoke them directly.

| File | Responsibility |
| --- | --- |
| `build-dsa.mjs` | Discover Markdown, render lessons and publish guide assets |
| `dsa/context.mjs` | Verify and publish contextual photographs |
| `dsa/tikz.mjs` | Compile technical diagrams with TeX and Poppler |
| `sync-blog.mjs` | Generate static blog pages from the CMS feed |
| `check-production-build.mjs` | Verify the production build paths, HTML assets, article route and TMDB legacy variable compatibility in PR CI |
| `shared/sitemap-xml.mjs` | XML escaping, dates and sitemap generation |
| `*.test.mjs` | Node integration and regression tests |

Keep orchestration at the entry points and reusable helpers in feature-specific directories. Preserve CLI options, public URLs and cross-repository entry points. Run the relevant tests before publishing. Do not commit generated output.

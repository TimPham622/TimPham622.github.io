# Personal website and DSA Guide

The homepage is a React and TypeScript portfolio built with Vite. React tests run with Vitest. [Pages CMS](https://github.com/TimPham622/cms) edits its sections, images, and Markdown blog. The homepage fetches `site.json` on load, with a bundled content snapshot if the CMS feed is temporarily unavailable.

## Repository structure

| Path | Purpose |
| --- | --- |
| `src/` | React/TypeScript portfolio, blog UI, styles and tests |
| `public/` | Public static files and media copied into the site |
| `dsa/` | Markdown guide, assets, browser scripts and authoring rules |
| `scripts/` | Stable build entry points, helper modules and Node tests |
| `browser-tests/` | Desktop/mobile browser tests, fixture blog and reviewed screenshots |
| `.github/workflows/` | Repository quality checks, DSA publication and dependency audits |
| `build/` | Generated production output; ignored on main |
| `build-ci/` | Isolated fixture build for browser tests; never published |
| `gh-pages` branch | Published site, including the portfolio, blog and DSA guide |

See [maintenance standards](CONTRIBUTING.md), [build scripts](scripts/README.md), and [DSA authoring](dsa/README.md). Update these documents whenever the corresponding structure or commands change.

## Setup

Use Node.js 22 (see `.nvmrc` and `package.json` engines). Run `npm ci` and `npm run hooks:install` once per clone to enable the tracked staged-file Prettier hook, then copy `.env.example` to `.env.local` and set `VITE_LASTFM_API_KEY` and `VITE_TMDB_API_KEY` for the live music and movie widgets. Start the development server with `npm start`.

`VITE_CMS_BASE_URL` defaults to `https://timpham622.github.io/cms`. The app also reads legacy `REACT_APP_*` client variables for compatibility during the migration. The public Last.fm account and chart settings, TMDB DVD shelf, and other section content are edited in Pages CMS. Browser-side API keys are visible in the built JavaScript; treat them as public client keys and apply provider restrictions where available.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked dependencies |
| `npm start` | Start the Vite development server |
| `npm run lint` | Run ESLint |
| `npm run format` | Format supported source files with Prettier |
| `npm run format:check` | Check source formatting |
| `npm run typecheck` | Check TypeScript |
| `npm test` | Run Node and React tests once (Vitest) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run build` | Build the full site to `build/` (Vite, DSA generator, CMS blog sync) |
| `npm run test:dsa` | Test the guide |
| `npm run build:dsa` | Generate the guide |
| `npm run test:ci` | Run all unit and integration tests without watch mode |
| `npm run build:ci` | Build an isolated deterministic fixture site |
| `npm run build:smoke` | Validate production directory structure after the production smoke build |
| `npm run test:browser` | Run Playwright desktop and mobile tests |
| `npm run hooks:install` | Enable the tracked local pre-commit hook (one-time setup) |
| `npm run format:staged` | Format and re-stage only staged supported source files |
| `npm run verify` | Run formatting, lint, types, tests, fixture build and browser tests |

The bulk curriculum and integrated chapter example tests compile and execute up to two independent examples concurrently, with separate temporary directories and individual failure labels. All examples remain mandatory. DSA implementation assertions and test-only drivers live in hidden Markdown test fences; the build renders only the visible code, and verification runs the reconstructed programs. See [hidden implementation tests](dsa/README.md#hidden-implementation-tests).

Full-guide tests and CLI builds share verified TikZ outputs in the ignored `.cache/dsa-diagrams/` directory by default. Set `DSA_DIAGRAM_CACHE=off` for an uncached build or override the directory with `DSA_DIAGRAM_CACHE`. See [diagram caching](dsa/README.md#fast-publishing) for toolchain invalidation and CI behaviour.

The formatting configuration excludes custom DSA Markdown and generated files. Full quality checks run for source changes and unverified bases; eligible documentation and DSA Markdown changes use focused checks on both pull requests and main pushes. See [browser testing](browser-tests/README.md) for baseline review and local setup.

## Blog build and URLs

The blog index is `/blog/`; each published post has `/blog/<slug>/`. GitHub Pages serves real `index.html` files for direct visits and refreshes. The CMS build renders Markdown, LaTeX, tables, code, and footnotes into sanitized HTML. This repository's `scripts/sync-blog.mjs` writes the blog pages using the compiled React HTML template, including static article content, title, description, canonical link, and social metadata. React takes over for theme control and tag filtering. The article data and static pages contain only published posts.

The blog uses the same navigation bar as the homepage, with a separate editorial layout. The theme choice is saved in localStorage across pages. Homepage section links from an article return to the corresponding homepage section.

`npm run build` builds the React app and syncs the latest [published CMS blog feed](https://timpham622.github.io/cms/blog/index.json). For a local CMS checkout, set `CMS_BLOG_SOURCE=/absolute/path/to/cms/dist/blog` when running the build. `CMS_BLOG_URL` can override the remote feed URL. The build fails if the feed is unavailable, preventing an incomplete deployment.

The CMS publishing workflow normally updates just the blog files on the deployed website's `gh-pages` branch after every CMS change, without rebuilding the React app. To enable that cross-repository update, configure the `WEBSITE_PUBLISH_TOKEN` secret in the CMS repository as described in its README. Without that token, the CMS feed updates but static website blog pages wait for a manual website deployment or workflow rerun after adding the secret.

## Sitemap

`scripts/sync-blog.mjs` generates `/sitemap.xml` alongside the static blog pages. It always includes the homepage and blog index, plus each published article with a validated `updated` date (or `date` when no valid update date exists). Drafts have no public article page or sitemap entry. The old hand-edited `public/sitemap.xml` was removed; both `npm run build` and CMS-triggered publication now use this one generator. A normal website build reads the current CMS blog feed before deployment, so it does not retain a stale static sitemap.

The deployed sitemap is [https://timpham622.github.io/sitemap.xml](https://timpham622.github.io/sitemap.xml). `public/robots.txt` references it while preserving crawler access. The file is served at the host root. Submit the full sitemap URL directly in **Google Search Console → Sitemaps → Add a new sitemap → sitemap.xml → Submit**. Google can revisit it as articles change; routine posts do not require resubmission.

To verify a CMS update, publish a post, wait for **Publish CMS content** to succeed, and check that its URL appears in the live sitemap. Unpublish the post and verify the URL disappears after the next successful workflow. The same workflow commits `blog/` and `sitemap.xml` together to `gh-pages`.

## Deploy and test

For ordinary authorised DSA changes, commit and push directly to `main`. No PR, merge approval, manual deploy command or scheduled follow-up is required. GitHub Actions verifies the commit and publishes only the guide after success. If verification fails, main retains the source change but the live guide stays at its last successful deployment; fix the issue and push again. The next push after a failed or unverified predecessor uses full verification. Full main runs retain production-path smoke checks and cache-only guide rebuilds. See [CONTRIBUTING.md](CONTRIBUTING.md#direct-to-main-workflow) for the direct-push rules. The command below is still for manually deploying the whole website, not routine guide edits.

The website's GitHub Pages source is the `gh-pages` branch. With the existing `.env.local` values in place, run:

```bash
npm ci
npx playwright install chromium
npm run deploy
```

The deploy command runs all verification stages through `scripts/predeploy.mjs`. Formatting, lint and type checking run alongside Node/React tests. After the isolated browser fixture build, browser tests and production assembly run in parallel. The fresh guide subtree is reused from the fixture build; the production React bundle and CMS blog are built separately. The guide's links and assets are validated before publishing. Any failed stage blocks `gh-pages` from publishing `build/`.

Local deployments reuse successful C++/Python program checks in the ignored `.cache/dsa-deploy-executables/` directory. Changed programs, harnesses, flags, timeouts and toolchains are checked again. Use `DSA_EXECUTABLE_FULL=1 npm run deploy` to rerun every executable check or `DSA_EXECUTABLE_CACHE=off npm run deploy` to disable the cache. Standalone `npm run verify` and GitHub Actions retain their existing behaviour. Install dependencies with `npm ci` after lockfile changes; deployment never reinstalls dependencies automatically. Each deployment logs stage timings for comparison. The CMS workflow then keeps the article files current. Avoid manually editing generated `build/blog` or `gh-pages/blog` files; the next CMS run regenerates them.

## DSA Guide

The static Markdown guide lives in `dsa/content/`. Run `npm run build:dsa` to build it independently or `npm run test:dsa` to run its tests. A full website build generates `/DSA-Guide/` before the blog sync. See [the authoring guide](dsa/README.md) for adding a chapter, lesson, mathematical expressions, diagrams and worked examples. The guide has its own sitemap at `/DSA-Guide/sitemap.xml` so the separate CMS blog sitemap can continue to be regenerated independently.

DSA diagrams now require a local TeX distribution (pdflatex, TikZ, standalone) and Poppler (pdftocairo). The DSA workflow installs these automatically, omitting unused LuaLaTeX format generation on CI runners, and publishes the guide to the existing gh-pages branch without replacing the portfolio or blog. See dsa/README.md for authoring and deployment details.

For DSA-only deployment, use the existing workflow from the repository root (authenticated GitHub CLI):

```bash
git checkout main
git pull --ff-only origin main
gh workflow run dsa-guide.yml --ref main
```

The workflow updates only the guide when DSA source or build dependencies change (or a normal manual dispatch requests publication). Eligible lesson Markdown changes against a successfully verified main base use the guide gate, including on pull requests; documentation-only changes skip builds. Other changes and manual runs retain full verification. The fast gate renders the entire guide, verifies links and assets, and restores compiled diagrams from a persistent cache. TeX is installed only on a cache miss. See [DSA publishing](dsa/README.md#fast-publishing). Full deployment requires TeX, Poppler and access to the published CMS feed. Do not commit `build/` to main.

The [Building small systems chapter](dsa/content/Systems-in-Practice/index.md) combines previous topics in an LRU cache, price–time matching engine and dependency-aware task scheduler. Its executable C++17/Python examples run in the Node test suite.

## Continuous integration and dependencies

The quality workflow runs on every push to main and pull request. Full verification requires zero lint warnings, checks formatting and types, runs all automated tests, builds the fixture site, and exercises both desktop and mobile browsers. The focused guide route instead checks rendering, source notation, structural invariants, links and assets, and executes only mapped affected lesson suites or changed LeetCode submissions when needed. It skips browser regression, React and TypeScript checks. Documentation-only changes check the diff without installing dependencies or building. DSA publication depends on successful validation. Pull requests restore the trusted main-branch diagram cache without saving to it; superseded PR runs are cancelled, but main publication runs are not. Full deployment remains the local command, which runs the same checks with bounded parallel stages and a local executable cache. External CMS publishing remains separate. A scheduled dependency audit records JSON reports without changing dependencies; Dependabot opens reviewable update PRs. Review security findings and upgrades individually; do not use forced audit fixes. See [browser testing](browser-tests/README.md) for screenshot review and baseline setup.

## Vite build and test migration

Vite builds the React client from the root `index.html` into `build/`. The DSA and CMS blog generators keep their existing entry points and direct article URLs. `npm run build:ci` emits isolated fixture content to `build-ci/`; do not deploy it. Vitest runs React unit tests; Playwright validates desktop and mobile browser behaviour and compares reviewed screenshot baselines. Full CI also builds to the actual `build/` production directory with fixture CMS data and synthetic legacy client keys, then checks routes, public assets and TMDB key substitution. This build is never deployed. Vite requires Node 22.12 or later; the repository uses Node 22.

New local configuration should use `VITE_*` client variables. `REACT_APP_*` is accepted as a migration fallback, but all variables embedded in the browser bundle are public and must not contain private service credentials. Keep the current TMDB integration working; the Last.fm provider restriction is a known pre-existing issue. An empty published CMS blog feed is expected and supported.

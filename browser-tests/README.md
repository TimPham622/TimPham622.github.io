# Browser regression tests

Playwright exercises the built website on desktop Chromium and mobile Chromium emulation. The fixture blog is not production content. The test build is isolated in `build-ci/`; never publish it. External API and CMS requests are blocked in browser tests; the existing live integration unit tests cover mocked API responses.

## Run locally

Use Node 22, Python 3, TeX and Poppler.

```bash
npm ci
npx playwright install chromium
npm run verify
```

To run browser tests only after a test build:

```bash
npm run build:ci
npm run test:browser
```

## Visual baseline review

The normal run captures screenshots in `test-results/`. Visual assertions compare against reviewed platform-specific PNGs in `browser-tests/snapshots/`; if none exists, the test is annotated as pending baseline review. Do not treat a missing baseline as a successful visual comparison.

Generate Linux baselines in GitHub Actions (the workflow uses Ubuntu 24.04 and the locked browser version):

```bash
gh workflow run dsa-guide.yml --ref main -f update_visual_baseline=true
```

Download the `browser-baselines` artifact from the completed run, review every screenshot, then extract its contents under `browser-tests/snapshots/` and commit the approved PNGs. A baseline-generation run never publishes the site. Re-run the normal quality workflow after committing the baselines. Never automatically approve screenshot changes; compare them to the intended design. Local macOS baselines are separate from Linux.

The DSA systems chapter browser test follows the guide index into each of its three lessons, checks the shared header, contents and table, and verifies default and page-wide code disclosure in both browser projects.

Browser reports and traces are uploaded as `browser-results` in CI. Keep tests deterministic and add coverage for changed routes, UI behaviour and responsive layouts.

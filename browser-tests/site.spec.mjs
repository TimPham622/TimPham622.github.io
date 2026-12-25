import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';

test.beforeEach(async ({ page }) => {
  // Keep the browser run independent of CMS availability, live APIs and remote fonts.
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://127.0.0.1:4173') return route.abort();
    if (url.pathname === '/__fixture_cms/site.json') {
      return route.fulfill({ status: 503, body: 'Use bundled portfolio content' });
    }
    return route.continue();
  });
});

test('portfolio navigation and persistent theme', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Personal Projects' })).toBeVisible();
  if (isMobile) await page.getByRole('button', { name: 'open drawer' }).click();
  await page.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page).toHaveURL(/#projects$/);
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('.main-container')).toHaveClass(/light-mode/);
  await page.reload();
  await expect(page.locator('.main-container')).toHaveClass(/light-mode/);
});

test('blog index, article deep link and reload', async ({ page }) => {
  await page.goto('/blog/');
  await expect(page.getByRole('heading', { name: 'Writing', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Regression test article' }).click();
  await expect(page).toHaveURL(/\/blog\/regression-test-article\/$/);
  await expect(page.getByRole('heading', { name: 'Regression test article' })).toBeVisible();
  await expect(page.getByText('A mathematical proof.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Proof' })).toBeVisible();
});

test('DSA guide renders math and preserves sidebar state', async ({ page, isMobile }) => {
  await page.goto('/DSA-Guide/Bit-Manipulation/');
  await expect(page.locator('article h1')).toBeVisible();
  await expect(page.locator('.katex').first()).toBeVisible();
  const article = page.locator('article');
  await expect(article).toBeVisible();
  const initial = await article.boundingBox();
  expect(initial).not.toBeNull();
  const toggle = page.locator('.sidebar-toggle');
  await toggle.click();
  await expect(page.locator('#guide-navigation')).toBeHidden();
  const collapsed = await article.boundingBox();
  expect(collapsed).not.toBeNull();
  if (!isMobile) expect(collapsed.width).toBeGreaterThan(initial.width);
  expect(collapsed.x + collapsed.width).toBeLessThanOrEqual(page.viewportSize().width + 1);
  await page.reload();
  await expect(page.locator('#guide-navigation')).toBeHidden();
  await toggle.click();
  await expect(page.locator('#guide-navigation')).toBeVisible();
});

test('DSA code controls and stack operations', async ({ page }) => {
  await page.goto('/DSA-Guide/Stacks-and-Queues/');
  const blocks = page.locator('details.code-block');
  const count = await blocks.count();
  expect(count).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Expand all' }).click();
  await expect(page.locator('details.code-block[open]')).toHaveCount(count);
  await page.getByRole('button', { name: 'Collapse all' }).click();
  await expect(page.locator('details.code-block[open]')).toHaveCount(0);

  const stack = page.locator('[data-dsa-visualiser="stack"]');
  await stack.getByLabel('Value').fill('7');
  await stack.getByRole('button', { name: 'Push', exact: true }).click();
  await stack.getByLabel('Value').fill('9');
  await stack.getByRole('button', { name: 'Push', exact: true }).click();
  await expect(stack.locator('[data-viz-size]')).toContainText('Size: 2');
  await stack.getByRole('button', { name: 'Pop', exact: true }).click();
  await expect(stack.getByRole('status')).toContainText('Removed 9');
  await expect(stack.locator('[data-viz-size]')).toContainText('Size: 1');
});

test('DSA dynamic array operations, shifts and capacity on desktop and mobile', async ({
  page,
}) => {
  await page.goto('/DSA-Guide/Arrays/Operations/');
  const array = page.getByRole('region', { name: 'Dynamic array visualiser' });
  await expect(array).toBeVisible();
  const value = array.getByLabel('Value');
  const index = array.getByRole('spinbutton', { name: 'Index', exact: true });
  const click = (name) => array.getByRole('button', { name, exact: true }).click();
  for (const x of ['4', '7', '2']) {
    await value.fill(x);
    await click('Append');
  }
  await expect(array.locator('[data-viz-size]')).toContainText('Model capacity: 4');
  await expect(array.locator('.viz-spare')).toHaveCount(1);
  await index.fill('1');
  await value.fill('9');
  await click('Insert at index');
  await expect(array.locator('.viz-cell:not(.viz-spare) .viz-number')).toHaveText([
    '4',
    '9',
    '7',
    '2',
  ]);
  await expect(array.locator('.is-highlighted')).toHaveCount(2);
  await expect(array.locator('[data-viz-python]')).toHaveText('a.insert(1, 9)');
  await click('Delete at index');
  await expect(array.getByRole('status')).toContainText('shifted 2 entries left');
  await expect(array.locator('.viz-cell:not(.viz-spare) .viz-number')).toHaveText(['4', '7', '2']);
  await index.fill('3');
  await click('Read index');
  await expect(array.getByRole('status')).toContainText('Invalid index');
  const bounds = await array.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize().width + 1);
  await click('Reset');
  await expect(array.locator('[data-viz-size]')).toContainText('Size: 0 · Model capacity: 0');
});

test('DSA systems chapter navigation and lesson code disclosure', async ({ page }) => {
  const chapter = '/DSA-Guide/Systems-in-Practice/';
  const lessons = [
    ['LRU cache', 'LRU-Cache', ['C++', 'Python', 'Python']],
    ['Matching engine', 'Matching-Engine', ['C++', 'Python']],
    ['Task scheduler', 'Task-Scheduler', ['C++', 'Python']],
  ];
  const main = page.getByRole('main');
  const directory = main.locator('.directory');
  await page.goto('/DSA-Guide/');
  await directory.getByRole('link', { name: 'Building small systems', exact: true }).click();
  await expect(page).toHaveURL(new URL(chapter, page.url()).href);
  await expect(
    main.getByRole('heading', { name: 'Building small systems', exact: true }),
  ).toBeVisible();

  for (const [title, slug, expectedLanguages] of lessons) {
    await page.goto(chapter);
    await directory.getByRole('link', { name: title, exact: true }).click();
    await expect(page).toHaveURL(new URL(chapter + slug + '/', page.url()).href);
    await expect(main.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await expect(page.locator('.guide-header')).toHaveCount(1);
    await expect(main.locator('details.toc')).toHaveAttribute('open', '');
    await expect(main.locator('table').first()).toBeVisible();
    const blocks = main.locator('details.code-block');
    const pseudocode = main.locator('details.code-block[data-code-default="open"]');
    const implementations = main.locator('details.code-block[data-code-default="closed"]');
    expect(await pseudocode.count()).toBeGreaterThan(0);
    await expect(implementations.locator('summary')).toHaveText(expectedLanguages);
    await expect(implementations.and(main.locator('[open]'))).toHaveCount(0);
    await expect(pseudocode.and(main.locator('[open]'))).toHaveCount(await pseudocode.count());
    await main.getByRole('button', { name: 'Expand all' }).click();
    await expect(main.locator('details.code-block[open]')).toHaveCount(await blocks.count());
    await main.getByRole('button', { name: 'Collapse all' }).click();
    await expect(main.locator('details.code-block[open]')).toHaveCount(0);
    await expect(main.locator('details.toc')).toHaveAttribute('open', '');
  }
});

for (const [name, route, selector] of [
  ['portfolio-navigation', '/', '#navigation'],
  ['blog-article', '/blog/regression-test-article/', '.blog-main'],
  ['dsa-header', '/DSA-Guide/Bit-Manipulation/', '.guide-header'],
]) {
  test(`visual: ${name}`, async ({ page }, info) => {
    await page.goto(route);
    const target = page.locator(selector);
    await expect(target).toBeVisible();
    // This callback executes inside the browser, not the Node test runner.
    // eslint-disable-next-line no-undef
    await page.evaluate(() => document.fonts.ready);
    const filename = `${name}.png`;
    await target.screenshot({ path: info.outputPath(filename), animations: 'disabled' });
    const baseline = new URL(
      `./snapshots/${process.platform}/${info.project.name}/${filename}`,
      import.meta.url,
    );
    if (process.env.UPDATE_VISUAL_BASELINE === '1' || existsSync(baseline)) {
      await expect(target).toHaveScreenshot(filename, { animations: 'disabled' });
    } else {
      info.annotations.push({
        type: 'visual-baseline-pending',
        description: 'Review and commit a baseline from the CI artifact before comparisons begin.',
      });
    }
  });
}

test('DSA TikZ diagrams scale proportionally within the available reading width', async ({
  page,
}) => {
  for (const route of ['/DSA-Guide/Arrays/Operations/', '/DSA-Guide/Disjoint-Set-Union/']) {
    await page.goto(route);
    const image = page.locator('figure.tikz-figure img').first();
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    const metrics = await image.evaluate((img) => {
      const bounds = img.getBoundingClientRect();
      const figure = img.closest('figure').getBoundingClientRect();
      return {
        width: bounds.width,
        height: bounds.height,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        available: figure.width,
      };
    });
    const expected = Math.min(2 * metrics.naturalWidth, 690, metrics.available);
    expect(Math.abs(metrics.width - expected)).toBeLessThanOrEqual(2);
    expect(metrics.width).toBeLessThanOrEqual(metrics.available + 1);
    expect(
      Math.abs(metrics.width / metrics.height - metrics.naturalWidth / metrics.naturalHeight),
    ).toBeLessThan(0.1);
  }
});

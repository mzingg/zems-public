import fs from 'node:fs';
import path from 'node:path';
import {expect, type Page, test} from '@playwright/test';

const REPO_ROOT = path.resolve(process.cwd(), '..', '..');
const IDENTITY = path.join(REPO_ROOT, '40_design', 'zems_identity');
const HEIGHT = 900;

type Scheme = 'light' | 'dark';

function tokenRgb(scheme: Scheme, name: string): string {
  const tokens = JSON.parse(fs.readFileSync(path.join(IDENTITY, 'tokens', `scheme.${scheme}.json`), 'utf8'));
  const hex: string = tokens.color[name].$value.hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}

async function boxes(page: Page) {
  const rail = await page.getByTestId('doc-nav').boundingBox();
  const article = await page.locator('article').boundingBox();
  return {rail: rail!, article: article!};
}

async function currentLinkStyle(page: Page) {
  return page.locator('[data-testid="doc-nav"] a[aria-current="page"]').evaluate((link) => {
    const style = getComputedStyle(link);
    return {background: style.backgroundColor, colour: style.color};
  });
}

test('the rail sits beside the content at 1280px @Smoke', async ({page}) => {
  await page.setViewportSize({width: 1280, height: HEIGHT});
  await page.goto('/value/docs/setup');

  const {rail, article} = await boxes(page);

  expect(rail.x + rail.width).toBeLessThanOrEqual(article.x);
});

test('the rail sits under the content at 870px wide @Smoke', async ({page}) => {
  await page.setViewportSize({width: 870, height: HEIGHT});
  await page.goto('/value/docs/setup');

  const {rail, article} = await boxes(page);

  expect(rail.y).toBeGreaterThanOrEqual(article.y + article.height - 1);
});

test('the rail sits beside the content at 871px wide @Smoke', async ({page}) => {
  await page.setViewportSize({width: 871, height: HEIGHT});
  await page.goto('/value/docs/setup');

  const {rail, article} = await boxes(page);

  expect(rail.x + rail.width).toBeLessThanOrEqual(article.x);
});

test('the current item on a library page takes the library tint and ink @Smoke', async ({page}) => {
  await page.emulateMedia({colorScheme: 'light'});
  await page.goto('/value/docs/setup');

  const style = await currentLinkStyle(page);

  expect(style.background).toBe(tokenRgb('light', 'lib-value-tint'));
  expect(style.colour).toBe(tokenRgb('light', 'lib-value-ink'));
});

test('the current item on a suite page takes the accent tint @Smoke', async ({page}) => {
  await page.emulateMedia({colorScheme: 'light'});
  await page.goto('/setup');

  const style = await currentLinkStyle(page);

  expect(style.background).toBe(tokenRgb('light', 'accent-tint'));
});

test('a closed navigation group opens and closes with its summary @Smoke', async ({page}) => {
  await page.goto('/setup');
  const group = page
    .getByTestId('doc-nav')
    .locator('details.zm-navgroup')
    .filter({has: page.locator('summary', {hasText: /^ZEMS Value$/})});
  const link = group.locator('a[href="/value/docs/setup"]');
  await expect(link).toBeHidden();

  await group.locator('summary').click();
  await expect(link).toBeVisible();
  await group.locator('summary').click();

  await expect(link).toBeHidden();
});

test('the links of a navigation group start further right than its label @Smoke', async ({page}) => {
  await page.goto('/value/docs/setup');
  const group = page.getByTestId('doc-nav').locator('details.zm-navgroup[open]');
  const textStart = (element: Element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect().x;
  };

  const label = await group.locator('summary').evaluate(textStart);
  const link = await group.locator('a').first().evaluate(textStart);

  expect(link).toBeGreaterThan(label);
});

for (const [path, token] of [
  ['/setup', 'accent'],
  ['/value/docs/setup', 'lib-value'],
] as const) {
  test(`the rule of the current item on ${path} takes the ${token} colour @Smoke`, async ({page}) => {
    await page.emulateMedia({colorScheme: 'light'});
    await page.goto(path);

    const rule = await page
      .locator('[data-testid="doc-nav"] .zm-navgroup a[aria-current="page"]')
      .evaluate((link) => getComputedStyle(link).borderLeftColor);

    expect(rule).toBe(tokenRgb('light', token));
  });
}

for (const scheme of ['light', 'dark'] as const) {
  test(`the page follows the ${scheme} colour scheme @Smoke`, async ({page}) => {
    await page.emulateMedia({colorScheme: scheme});
    await page.goto('/');

    const background = await page.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor);

    expect(background).toBe(tokenRgb(scheme, 'background'));
  });
}

test('a Java fence is coloured and its Copy button copies the code @Smoke', async ({page}) => {
  await page.addInitScript(() => {
    const copied: string[] = [];
    Object.defineProperty(window, '__copied', {value: copied});
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text: string) => {
          copied.push(text);
          return Promise.resolve();
        },
      },
      configurable: true,
    });
  });
  await page.goto('/value/docs/collections');

  const code = page.locator('code.language-java:has(.hl-k)').first();
  await expect(code.locator('.hl-k').first()).toBeVisible();
  const frame = page.locator('.zm-code').filter({has: code}).first();
  const text = await frame.locator('pre').evaluate((pre) => pre.textContent);
  await frame.locator('button.zm-copy').click();

  const copied = await page.evaluate(() => (window as unknown as {__copied: string[]}).__copied);
  expect(copied).toEqual([text]);
});

test('the favicon source is the identity mark @Smoke', async ({request}) => {
  const response = await request.get('/icon.svg');

  expect(response.status()).toBe(200);
  const mark = fs.readFileSync(path.join(IDENTITY, 'logo', 'zems-mark.svg'));
  expect(Buffer.compare(await response.body(), mark)).toBe(0);
});

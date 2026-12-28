import {expect, test} from '@playwright/test';
import type {Page} from '@playwright/test';
import {colorHex, hexToRgb, sizeValue} from '../test-support/identity.ts';
import type {Scheme} from '../test-support/identity.ts';

const SECTIONS = [
  'button',
  'search-field',
  'code-block',
  'section-label',
  'callout',
  'table',
  'tabs',
  'breadcrumbs',
  'page-links',
  'card',
  'tag',
  'text-field',
  'checkbox',
  'select',
  'site-header',
  'site-footer',
  'side-nav',
  'row-card',
  'jump-card',
  'guide-list',
  'table-of-contents',
  'library-card',
  'companion-row',
  'faq-item',
  'essay-item',
  'library-badge',
];

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

async function expectTabsSwitch(page: Page) {
  const tabs = page.getByTestId('preview-tabs');
  const maven = tabs.getByRole('tabpanel', {name: 'Maven'});
  const gradle = tabs.getByRole('tabpanel', {name: 'Gradle'});
  await expect(maven).toBeVisible();
  await tabs.getByRole('tab', {name: 'Gradle'}).click();
  await expect(gradle).toBeVisible();
  await expect(maven).toBeHidden();
}

test('Verify every component has its preview section without console errors -- @Smoke', async ({page}) => {
  const errors = collectConsoleErrors(page);
  await page.goto('/');
  for (const name of SECTIONS) await expect(page.getByTestId(`preview-${name}`)).toHaveCount(1);
  await expect(page.locator('[data-testid^="preview-"]')).toHaveCount(SECTIONS.length);
  expect(errors).toEqual([]);
});

test('Verify hydrated Tabs switch panels by click and wrap on ArrowRight -- @Smoke', async ({page}) => {
  await page.goto('/');
  await expectTabsSwitch(page);
  const tabs = page.getByTestId('preview-tabs');
  const all = tabs.getByRole('tab');
  const last = all.last();
  await last.click();
  await last.press('ArrowRight');
  await expect(all.first()).toBeFocused();
  await expect(all.first()).toHaveAttribute('aria-selected', 'true');
});

test('Verify the static page shows every panel without script and switches with it -- @Smoke', async ({
  browser,
  baseURL,
}) => {
  const plain = await browser.newContext({javaScriptEnabled: false, baseURL});
  const plainPage = await plain.newPage();
  await plainPage.goto('/static.html');
  const panels = plainPage.getByTestId('preview-tabs').locator('.zm-tabs:not([data-tabs-static]) .zm-tabs__panel');
  expect(await panels.count()).toBeGreaterThan(1);
  for (const panel of await panels.all()) {
    await expect(panel).toBeVisible();
    await expect(panel.locator('.zm-tabs__heading')).toBeVisible();
  }
  await expect(plainPage.locator('[role=tablist]')).toHaveCount(0);
  await plain.close();

  const scripted = await browser.newContext({baseURL});
  const page = await scripted.newPage();
  await page.goto('/static.html');
  await expect(page.getByTestId('preview-tabs').getByRole('tablist')).toHaveCount(1);
  await expectTabsSwitch(page);
  await scripted.close();
});

for (const scheme of ['light', 'dark'] as Scheme[]) {
  test(`Verify the ${scheme} scheme paints the background and the primary button from the tokens -- @Smoke`, async ({
    page,
  }) => {
    await page.emulateMedia({colorScheme: scheme});
    await page.goto('/');
    const body = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(body).toBe(hexToRgb(colorHex(scheme, 'background')));
    const primary = page.getByTestId('preview-button').locator('.zm-btn--primary').first();
    await expect(primary).toHaveCSS('background-color', hexToRgb(colorHex(scheme, 'accent')));
  });
}

test('Verify the keyboard focus outline and the square corners -- @Smoke', async ({page, browserName}) => {
  await page.emulateMedia({colorScheme: 'light'});
  await page.goto('/');
  const firstButton = page.getByTestId('preview-button').locator('.zm-btn').first();
  // Safari's default on macOS leaves links out of the plain Tab order; only Option+Tab reaches them.
  const nextFocusKey = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  for (let i = 0; i < 60 && !(await firstButton.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press(nextFocusKey);
  }
  await expect(firstButton).toBeFocused();
  await expect(firstButton).toHaveCSS('outline-style', 'solid');
  await expect(firstButton).toHaveCSS('outline-width', sizeValue('focus-width'));
  await expect(firstButton).toHaveCSS('outline-offset', sizeValue('focus-offset'));
  await expect(firstButton).toHaveCSS('outline-color', hexToRgb(colorHex('light', 'accent')));
  await expect(firstButton).toHaveCSS('border-radius', '0px');
  await expect(page.getByTestId('preview-card').locator('.zm-card').first()).toHaveCSS('border-radius', '0px');
  await expect(page.getByTestId('preview-text-field').locator('.zm-input').first()).toHaveCSS('border-radius', '0px');
});

const DISCLOSURES = [
  {section: 'faq-item', details: '.zm-faq', index: 0, body: '.zm-faq__panel'},
  {section: 'companion-row', details: '.zm-companion', index: 1, body: '.zm-companion__body'},
  {section: 'side-nav', details: '.zm-navgroup', index: 1, body: 'a'},
];

for (const {section, details, index, body} of DISCLOSURES) {
  test(
    'Verify the ' + section + ' disclosure opens and closes with script disabled -- @Smoke',
    async ({browser, baseURL}) => {
      const plain = await browser.newContext({javaScriptEnabled: false, baseURL});
      const page = await plain.newPage();
      await page.goto('/static.html');
      const item = page
        .getByTestId('preview-' + section)
        .locator(details)
        .nth(index);
      await expect(item).not.toHaveAttribute('open', /.*/);
      await expect(item.locator(body).first()).toBeHidden();
      await item.locator('summary').first().click();
      await expect(item).toHaveAttribute('open', /.*/);
      await expect(item.locator(body).first()).toBeVisible();
      await item.locator('summary').first().click();
      await expect(item).not.toHaveAttribute('open', /.*/);
      await expect(item.locator(body).first()).toBeHidden();
      await plain.close();
    }
  );
}

for (const path of ['/', '/static.html']) {
  test('Verify Copy puts the code text on the clipboard on ' + path + ' -- @Smoke', async ({page}) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: (text: string) => {
            Reflect.set(window, '__copied', text);
            return Promise.resolve();
          },
        },
        configurable: true,
      });
    });
    await page.goto(path);
    const frame = page.getByTestId('preview-code-block').locator('.zm-code:has(.zm-copy)').first();
    await expect(frame.locator('.zm-copy')).toHaveCount(1);
    const expected = await frame.locator('pre').textContent();
    await frame.locator('.zm-copy').click();
    await expect.poll(() => page.evaluate(() => Reflect.get(window, '__copied'))).toBe(expected);
  });
}

for (const scheme of ['light', 'dark'] as Scheme[]) {
  test(
    'Verify the default library badge is painted with lib-value in the ' + scheme + ' scheme -- @Smoke',
    async ({page}) => {
      await page.emulateMedia({colorScheme: scheme});
      await page.goto('/');
      const badge = page.getByTestId('preview-library-badge').locator('.zm-badge:not([class*="zm-badge--"])').first();
      await expect(badge).toHaveCSS('background-color', hexToRgb(colorHex(scheme, 'lib-value')));
    }
  );
}

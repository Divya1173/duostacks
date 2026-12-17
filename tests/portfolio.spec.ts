import { test, expect } from '@playwright/test';

test('portfolio navigation, project details, and contact links work', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Divya Mohan runs the whole stack.');
  await page.getByText('About this work', { exact: false }).first().click();
  await expect(page.getByText('Led the migration of Seclore Online from ECS to EKS.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', 'mailto:thakurdivya.mohan@gmail.com');
  await page.getByRole('link', { name: 'Explore my resume' }).click();
  await expect(page).toHaveURL(/\/resume\/$/);
  await expect(page.getByRole('heading', { name: 'Divya Mohan', exact: true })).toBeVisible();
  await expect(page.getByText('Previously earned; listed validity ended in 2025', { exact: false })).toHaveCount(2);
  await page.evaluate(() => { window.print = () => { document.body.dataset.printed = 'true'; }; });
  await page.getByRole('button', { name: 'Print / Save PDF' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-printed', 'true');
});

test('stack layers open by click, plate, and keyboard', async ({ page }) => {
  await page.goto('/');
  const panel = (name: string) => page.getByRole('tabpanel', { name });
  await expect(panel('Containers')).toBeVisible();
  await page.getByRole('tab', { name: 'Cloud' }).click();
  await expect(panel('Cloud')).toContainText('Route 53');
  await expect(page.getByRole('tabpanel')).toHaveCount(1);
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('tab', { name: 'Code' })).toBeFocused();
  await expect(panel('Code')).toContainText('Python');
  await page.locator('[data-plate]').nth(1).click({ position: { x: 177, y: 150 } });
  await expect(panel('Delivery')).toBeVisible();
});

test('all portfolio links resolve, including fragment targets', async ({ page, request }) => {
  for (const route of ['/', '/resume/', '/people/divya-mohan/', '/people/divya-mohan/resume/']) {
    await page.goto(route);
    const hrefs = await page.locator('a[href]').evaluateAll(links => links.map(link => link.getAttribute('href')!));
    for (const href of new Set(hrefs)) {
      if (href.startsWith('mailto:') || href.startsWith('https:')) continue;
      const url = new URL(href, page.url());
      const response = await request.get(url.pathname);
      expect(response.status(), href).toBe(200);
      if (url.hash) expect(await response.text(), href).toContain(`id="${url.hash.slice(1)}"`);
    }
  }
});

for (const width of [320, 375, 768, 1440]) {
  test(`portfolio and resume fit a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/resume/']) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const sizes = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: innerWidth }));
      expect(sizes.content, route).toBeLessThanOrEqual(sizes.viewport);
      await expect(page.locator('h1')).toBeVisible();
      const textSizes = await page.locator('.hero-summary, .project-description, .experience-item > p:last-child, .resume-section ul, .resume-skill p').evaluateAll(elements => elements.map(element => parseFloat(getComputedStyle(element).fontSize)));
      expect(textSizes.length).toBeGreaterThan(0);
      for (const size of textSizes) expect(size, `${route} readable body text`).toBeGreaterThanOrEqual(16);
    }
  });
}

test('canonical URLs, sitemap, and print layout are usable', async ({ page, request }, testInfo) => {
  await page.goto('/people/divya-mohan/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://duostacks.dev/');
  await page.goto('/people/divya-mohan/resume/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://duostacks.dev/resume/');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.site-header')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Print / Save PDF' })).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeVisible();
  await page.pdf({ path: testInfo.outputPath('resume.pdf'), format: 'A4', printBackground: true });
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain('<loc>https://duostacks.dev/resume/</loc>');
});

test('desktop and mobile visual references', async ({ page }, testInfo) => {
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: testInfo.outputPath(`portfolio-${width}.png`), fullPage: true });
  }
});

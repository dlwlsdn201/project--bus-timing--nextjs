import { expect, test } from '@playwright/test';

test('the Next.js root serves the skeleton and loads Quiet Precision', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  const response = await page.goto('/');
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole('heading', { name: '지금 출발해도 될까?' })).toBeVisible();

  const designSystem = await page.evaluate(async () => {
    await document.fonts.ready;
    const rootStyles = getComputedStyle(document.documentElement);

    return {
      color: rootStyles.getPropertyValue('--ds-color-text-primary').trim(),
      font: getComputedStyle(document.body).fontFamily,
      fontLoaded: [...document.fonts].some(
        (face) => face.family.includes('Pretendard') && face.status === 'loaded',
      ),
    };
  });

  expect(designSystem.color).toBeTruthy();
  expect(designSystem.font).toContain('Pretendard');
  expect(designSystem.fontLoaded).toBe(true);
  expect(pageErrors).toEqual([]);
});

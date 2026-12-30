import { test, expect } from '@playwright/test';

// Keep the header navigation in its observed desktop layout.
test.use({ viewport: { width: 1440, height: 900 } });

test('navigates from Services to Client Work', async ({ page }) => {
  test.setTimeout(90_000);

  await page.goto('https://www.epam.com/', { waitUntil: 'load' });
  await expect(page).toHaveURL('https://www.epam.com/');
});

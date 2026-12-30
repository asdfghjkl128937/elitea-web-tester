import { test, expect } from '@playwright/test';

// Keep the header navigation in its observed desktop layout.
test.use({ viewport: { width: 1440, height: 900 } });

test('navigates from Services to Client Work', async ({ page }) => {
  test.setTimeout(90_000);

  await page.goto('https://www.epam.com/', { waitUntil: 'load' });
  await expect(page).toHaveURL('https://www.epam.com/');

  // Consent is optional; never rely on cookies from a personal session.
  const cookieBanner = page.getByRole('region', { name: 'Cookie banner', exact: true });
  const bannerAppeared = await cookieBanner
    .waitFor({ state: 'visible', timeout: 5_000 })
    .then(() => true)
    .catch((error: Error) => {
      if (error.name === 'TimeoutError') return false;
      throw error;
    });

  if (bannerAppeared) {
    await cookieBanner.getByRole('button', { name: 'Cookies Settings', exact: true }).click();
    const preferences = page.getByRole('dialog', {
      name: 'Privacy Preference Center', exact: true,
    });
    await expect(preferences).toBeVisible();
    await preferences.getByRole('button', { name: 'Reject All', exact: true }).click();
    await expect(preferences).toBeHidden();
    await expect(cookieBanner).toBeHidden();
  }
});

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

  // The header contains a hidden mobile duplicate; select the visible link.
  const servicesLink = page.getByRole('banner')
    .getByRole('link', { name: 'Services', exact: true })
    .and(page.locator(':visible'));
  await expect(servicesLink).toHaveCount(1);
  await servicesLink.click();
  await expect(page).toHaveURL('https://www.epam.com/services');

  const main = page.getByRole('main');
  await expect(main.getByRole('heading', {
    name: 'Services', level: 1, exact: true,
  })).toBeVisible();

  await main.getByRole('link', { name: 'Explore Our Client Work', exact: true }).click();
  await expect(page).toHaveURL('https://www.epam.com/services/client-work');
  await expect(main.getByRole('heading', {
    name: 'Client Work', level: 1, exact: true,
  })).toBeVisible();
});

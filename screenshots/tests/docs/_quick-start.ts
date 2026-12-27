/*
 * Seeds an app from the hotel template for the Quick Start Guides.
 */
import { Page } from '@playwright/test';

const APP_NAME = 'my-hotel';
const TEMPLATE_TITLE = 'Hotel Website';
const TEMPLATE_TIMEOUT = 60_000;

export async function seedQuickStart(page: Page) {
    await page.goto('/app');
    await page.getByTestId('new-app').first().waitFor();

    const appHeading = page.getByRole('heading', { name: APP_NAME, exact: true });
    if (await appHeading.isVisible()) {
        return;
    }

    await page.getByTestId('new-app').first().click();

    const dialog = page.getByTestId('dialog');
    await dialog.locator('#name').fill(APP_NAME);
    await dialog.getByRole('heading', { name: TEMPLATE_TITLE }).click();
    await dialog.getByRole('button', { name: 'Create' }).click();

    // The template is imported before the request completes.
    await appHeading.waitFor({ timeout: TEMPLATE_TIMEOUT });
}

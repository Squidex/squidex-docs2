/*
 * The catalogue of documentation screenshots.
 *
 * Each entry declares WHAT to capture (a URL in the seeded app), HOW to frame it, and WHERE it
 * lands under static/images. The `name` is the output path (without extension) and is chosen to
 * be descriptive and stable - no more `2022-10-20_07-33.png`.
 *
 * `anchors` maps a callout id to a selector. At capture time each selector is measured and written
 * to `<name>.anchors.json`; the docs reference those ids from <Callout anchor="..."> so the
 * annotation text lives in Markdown (searchable, translatable) while its position is generated.
 *
 * `url`: relative to the seeded app (`/app/<appName>/<url>`), unless it starts with '/'.
 */
import { Page } from '@playwright/test';
import type { Pad } from './lib/annotate';

export type Shot = {
    name: string;
    url: string;
    prepare?: (page: Page) => Promise<void>;
    anchors?: Record<string, string>;
    // Crop to a single DOM element (dialog, card, row, panel) instead of the whole page.
    clip?: string;
    // Breathing room (px) around the clipped element; number for all sides, or per-side.
    pad?: Pad;
    fullPage?: boolean;
    mask?: (page: Page) => ReturnType<Page['locator']>[];
};

// These two images need a real delivery log. Seed the private HTTP example once,
// then capture the first attempt while pending and the second after automatic retry.
const webhookExample = process.env.WEBHOOK_EXAMPLE_RULE;
const deliveryShots: Shot[] = webhookExample ? [1, 2].map(attempt => ({
    name: attempt === 1 ? 'squidex/webhook-delivery-first-attempt' : 'squidex/webhook-delivery-retry',
    url: 'rules',
    prepare: async (page: Page) => {
        const rule = page.locator('sqx-rule').filter({ hasText: webhookExample });
        await rule.getByRole('link', { name: 'Logs', exact: true }).click();
        const status = attempt === 1 ? 'Pending' : 'Completed';
        const event = page.locator('table tbody').filter({
            has: page.locator('td.cell-label2').getByText(status, { exact: true }),
        });
        await event.locator('.cell-actions button.btn-expand').click();
        const step = event.locator('sqx-state-step').filter({ hasText: 'Webhook' });
        await step.locator('button.btn-expand').click();
        await step.getByRole('button', { name: attempt === 1 ? /Attempt\s*#1/ : /^#2$/ }).click();
        await step.getByText(attempt === 1 ? 'An error occurred while sending the request.' : /HTTP\/\d(?:\.\d)?\s+204\b/, { exact: attempt === 1 }).first().waitFor();
    },
    clip: 'sqx-state-step sqx-history-step > .step > .col > .details',
    anchors: {
        selectedAttempt: 'sqx-state-step .nav-link.active',
        result: 'sqx-state-attempt label.mt-3',
    },
})) : [];

export const shots: Shot[] = [
    ...deliveryShots,
    // --- Schemas -----------------------------------------------------------------------------
    {
        name: 'schemas/schema-list',
        url: 'schemas',
        anchors: {
            addSchema: 'button[aria-label="Create Schema"], [aria-label="Create Schema"]',
        },
    },
    {
        name: 'schemas/create-schema-dialog',
        url: 'schemas',
        prepare: async page => {
            await page.getByLabel('Create Schema').click();
            await page.getByTestId('dialog').waitFor();
        },
        clip: '[data-testid="dialog"]',
        anchors: {
            name: '[data-testid="dialog"] input#name, [data-testid="dialog"] input',
            create: '[data-testid="dialog"] button:has-text("Create")',
        },
    },
    {
        name: 'schemas/schema-with-fields',
        url: 'schemas/docs-schema',
        anchors: {
            addField: 'button:has-text("Add Field")',
            options: '[aria-label="Options"]',
        },
    },
    {
        // The Rich Text field editor (sqx-rich-editor), with some sample content typed in so the
        // formatting toolbar and a filled document are both visible.
        name: 'schemas/rich-text-editor',
        url: 'content/docs-schema/new',
        prepare: async page => {
            const editor = page.locator('sqx-rich-editor .ProseMirror').first();
            await editor.waitFor({ state: 'visible' });
            await editor.click();
            await page.keyboard.type('Sustainable eating by FoodCo');
            await page.keyboard.press('Enter');
            await page.keyboard.type('FoodCo helps restaurants cut food waste and serve fresher meals.');
            await page.waitForTimeout(300);
        },
        clip: 'sqx-rich-editor',
        pad: 8,
    },
    {
        name: 'schemas/add-field-dialog',
        url: 'schemas/docs-schema',
        prepare: async page => {
            await page.getByRole('button', { name: /Add Field/ }).first().click();
            await page.getByTestId('dialog').waitFor();
        },
        clip: '[data-testid="dialog"]',
        pad: 16, // a little breathing room around the dialog
    },

    // --- Fields / editors --------------------------------------------------------------------
    {
        name: 'fields/content-editors',
        url: 'content/docs-editors/new',
        mask: page => [page.locator('sqx-geolocation-editor')],
    },

    // --- Content -----------------------------------------------------------------------------
    {
        name: 'content/content-list',
        url: 'content/docs-schema',
        mask: page => [page.locator('sqx-content-list-field small')],
        anchors: {
            newContent: 'button:has-text("New")',
            export: 'button[aria-label="Export contents"]',
        },
    },
    {
        name: 'content/new-content',
        url: 'content/docs-schema/new',
    },

    // --- Content export (#9) -----------------------------------------------------------------
    {
        name: 'content/export-dialog',
        url: 'content/docs-schema',
        prepare: async page => {
            await page.getByRole('button', { name: 'Export contents' }).click();
            await page.locator('#exportFormatCsv').waitFor({ state: 'visible' });
        },
        clip: '.modal-content',
        // Anchor to the real controls; the capture tool places each badge in the nearest empty space
        // around them (clear of labels and of each other), so tight anchors are fine.
        anchors: {
            format: '#exportFormatCsv',
            unpublished: '#exportUnpublished',
            fields: '#exportFields',
            start: 'sqx-contents-export-dialog button.btn-primary',
        },
    },
    {
        name: 'content/export-jobs',
        url: 'settings/jobs',
        anchors: {
            status: 'sqx-job sqx-status-icon',
            download: 'sqx-job a[aria-label="Download"]',
        },
    },

    // --- Assets ------------------------------------------------------------------------------
    {
        name: 'assets/asset-library',
        url: 'assets',
    },

    // --- Rules -------------------------------------------------------------------------------
    {
        name: 'rules/rule-list',
        url: 'rules',
    },
    {
        name: 'rules/rule-builder',
        url: 'rules/new',
        anchors: {
            addTrigger: '[aria-label="Add Trigger"]',
            addStep: '[aria-label="Add Step"]',
        },
    },

    // --- Settings ----------------------------------------------------------------------------
    {
        name: 'settings/languages',
        url: 'settings/languages',
    },
    {
        name: 'settings/roles',
        url: 'settings/roles',
    },
    {
        name: 'settings/workflows',
        url: 'settings/workflows',
    },
    {
        name: 'settings/clients',
        url: 'settings/clients',
        mask: page => [page.locator('sqx-client input')],
    },

    // --- API ---------------------------------------------------------------------------------
    {
        name: 'api/api-overview',
        url: 'api',
    },
];

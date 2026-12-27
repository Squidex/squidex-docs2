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

export const shots: Shot[] = [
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

    // --- Custom partitions (seeded in an own app, see tests/docs/_partitions.ts) ---------------
    {
        name: 'partitions/partition-settings',
        url: '/app/docs-partitions/settings/partitions',
        prepare: async page => {
            // The default viewport is too small to show all settings.
            await page.setViewportSize({ width: 1280, height: 900 });
            await page.getByTestId('partition_regional').getByLabel('Options').click();
            await page.getByRole('button', { name: 'Add Dimension' }).waitFor();
        },
        anchors: {
            addPartition: 'sqx-partition-add-form button[type="submit"]',
            options: '[data-testid="partition_regional"] [aria-label="Options"]',
            addDimension: '[data-testid="partition_regional"] button:has-text("Add Dimension")',
            order: '[data-testid="partition_regional"] .drag-handle',
            save: '[data-testid="partition_regional"] button[type="submit"]',
        },
    },
    {
        name: 'partitions/dimension-dialog',
        url: '/app/docs-partitions/settings/partitions',
        prepare: async page => {
            // The default viewport is too small to show all settings.
            await page.setViewportSize({ width: 1280, height: 1100 });
            await page.getByTestId('partition_regional').getByLabel('Options').click();
            await page.locator('.dimension', { hasText: 'market' }).getByLabel('Edit').click();
            await page.locator('.modal-content sqx-partition-value', { hasText: 'Austria' }).getByLabel('Options').click();
            await page.locator('#at_isMaster').waitFor();
        },
        clip: '.modal-content',
        anchors: {
            addValue: '.modal-content button:has-text("Add Value")',
            fallback: '.modal-content .fallback-value',
            isMaster: '#at_isMaster',
        },
    },
    {
        name: 'partitions/content-field',
        url: '/app/docs-partitions/content/pages',
        prepare: async page => {
            // The labels of the values are truncated in the default viewport.
            await page.setViewportSize({ width: 1800, height: 900 });
            await page.locator('table tbody tr').first().click();
            await page.locator('sqx-field-partitions').waitFor();
            await page.mouse.move(0, 0);
            await page.waitForLoadState('networkidle');
        },
        clip: 'sqx-content-field .table-items-row',
        pad: 8,
        anchors: {
            dimensions: 'sqx-field-partitions sqx-field-dimensions',
            addValue: 'sqx-field-partitions .partition-add button',
            remove: 'sqx-field-partitions .partition [aria-label]:has(.icon-bin3)',
        },
    },

    // --- Quick Start Guides (seeded in an own app, see tests/docs/_quick-start.ts) --------------
    {
        name: 'quick-start/create-app',
        url: '/app',
        prepare: async page => {
            // The default viewport is too small to show all templates.
            await page.setViewportSize({ width: 1280, height: 900 });
            await page.getByTestId('new-app').first().click();
            await page.getByTestId('dialog').locator('#name').fill('my-hotel');
            await page.getByRole('heading', { name: 'Hotel Website' }).click();
            await page.waitForLoadState('networkidle');
        },
        clip: '.modal-content',
        anchors: {
            name: '.modal-content #name',
            template: '.modal-content .card-template:has-text("Hotel Website")',
            create: '.modal-content button:has-text("Create")',
        },
    },
    {
        name: 'quick-start/clients',
        url: '/app/my-hotel/settings/clients',
        prepare: async page => {
            await page.getByRole('heading', { name: 'Website', exact: true }).waitFor();
        },
        clip: 'sqx-client:has(h3:text-is("Website"))',
        pad: 8,
        // Do not publish secrets, even of a local app.
        mask: page => [page.locator('sqx-client input[id*="clientSecret"]')],
    },

    // --- API ---------------------------------------------------------------------------------
    {
        name: 'api/api-overview',
        url: 'api',
    },
];

/*
 * Fixture for the capture project: exposes the names of the seeded app/schemas that the
 * docs-setup project created, so the capture spec can navigate into them.
 */
import { readJsonAsync } from '../utils';
import { test as base } from '../given-login/_fixture';
export { expect } from '@playwright/test';

type DocsConfig = {
    appName: string;
    schemaName: string;
    schemaForEditors: string;
};

export const test = base.extend<{}, DocsConfig>({
    appName: [async ({}, use) => {
        const config = await readJsonAsync<DocsConfig>('docs', null!);
        await use(config.appName);
    }, { scope: 'worker' }],

    schemaName: [async ({}, use) => {
        const config = await readJsonAsync<DocsConfig>('docs', null!);
        await use(config.schemaName);
    }, { scope: 'worker' }],

    schemaForEditors: [async ({}, use) => {
        const config = await readJsonAsync<DocsConfig>('docs', null!);
        await use(config.schemaForEditors);
    }, { scope: 'worker' }],
});

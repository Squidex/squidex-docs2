/*
 * Seeds a dedicated, deterministic app for the documentation screenshots.
 *
 * Based on squidex/squidex -> tools/e2e/tests/visual/_setup.ts, but made idempotent and resilient so
 * it can be re-run against a long-lived local instance: it creates each thing only if missing, keeps
 * content/asset/rule creation independent, and treats the "one field per editor" schema as best-effort
 * (that step depends on the in-app code editor, which differs between Squidex versions).
 */
import { readFile } from 'fs/promises';
import path from 'path';
import { test as setup } from '../given-login/_fixture';
import { writeJsonAsync } from '../utils';
import { EDITORS_SCHEMA } from './_editors';
import { seedPartitions } from './_partitions';
import { seedQuickStart } from './_quick-start';

setup('prepare docs app', async ({ page, appsPage, assetsPage, contentsPage, contentPage, rulesPage, rulePage, schemasPage, schemaPage }) => {
    setup.setTimeout(180_000);

    const appName = 'docs-screens';
    const schemaName = 'docs-schema';
    const schemaForEditors = 'docs-editors';

    await writeJsonAsync('docs', { appName, schemaName, schemaForEditors });

    const isVisible = (locator: ReturnType<typeof page.locator>, timeout = 3000) =>
        locator.first().waitFor({ state: 'visible', timeout }).then(() => true, () => false);

    // --- App ---------------------------------------------------------------------------------
    await appsPage.goto();
    if (!await page.getByRole('heading', { name: appName, exact: true }).isVisible()) {
        await appsPage.createNewApp(appName);
    }

    // --- Content schema + fields -------------------------------------------------------------
    await schemasPage.goto(appName);
    if (!await hasSchema(schemaName)) {
        const schemaDialog = await schemasPage.openSchemaDialog();
        await schemaDialog.enterName(schemaName);
        await schemaDialog.save();

        await schemaPage.publish();

        for (const [name, type] of [['title', 'String'], ['count', 'Number'], ['active', 'Boolean'], ['text', 'RichText']]) {
            const fieldDialog = await schemaPage.openFieldWizard();
            await fieldDialog.enterName(name);
            await fieldDialog.enterType(type);
            await fieldDialog.createAndClose();

            const fieldRow = await schemaPage.getFieldRow(name);
            await fieldRow.root.waitFor({ state: 'visible' });
        }
    }

    // --- Content (several items, so export/list screenshots have rows) ------------------------
    await contentsPage.goto(appName, schemaName);
    const rows = page.locator('table tbody tr');
    if (!await isVisible(rows)) {
        for (const title of ['Hello Squidex', 'Getting started', 'Content export demo']) {
            // Reload the page, so that the notification of the previous item is gone.
            await contentsPage.goto(appName, schemaName);
            await contentsPage.addContent();
            await page.locator('sqx-field-editor').first().getByRole('textbox').fill(title);
            await contentPage.savePublishAndClose();
        }
    }

    // --- Asset (best-effort) -----------------------------------------------------------------
    try {
        await assetsPage.goto(appName);
        if (!await isVisible(page.locator('sqx-asset'))) {
            await assetsPage.uploadFile({
                name: 'logo.png',
                buffer: await readFile(path.join(__dirname, '../../assets/logo-squared.png')),
                mimeType: 'image/png',
            });
            await assetsPage.getAssetCard('logo.png').then(x => x.root.waitFor({ state: 'visible' }));
        }
    } catch (e) {
        console.warn('asset seeding skipped:', (e as Error).message);
    }

    // --- Rule (best-effort) ------------------------------------------------------------------
    try {
        await rulesPage.goto(appName);
        if (!await isVisible(page.locator('div.card'))) {
            await rulesPage.addRule();
            const triggerDialog = await rulePage.addTrigger();
            await triggerDialog.selectContentChangedTrigger();
            await triggerDialog.add();
            const stepDialog = await rulePage.addStep();
            await stepDialog.selectWebhookAction();
            await stepDialog.add();
            await rulePage.enterName('docs-rule');
            await rulePage.save();
        }
    } catch (e) {
        console.warn('rule seeding skipped:', (e as Error).message);
    }

    // --- Editors schema (best-effort; depends on the in-app code editor) ----------------------
    try {
        await schemasPage.goto(appName);
        if (!await hasSchema(schemaForEditors)) {
            const editorsDialog = await schemasPage.openSchemaDialog();
            await editorsDialog.enterName(schemaForEditors);
            await editorsDialog.save();
        }
        await page.goto(`/app/${appName}/schemas/${schemaForEditors}?tab=json`);
        const ace = page.locator('.ace_editor');
        const monaco = page.locator('.monaco-editor');
        const json = JSON.stringify(EDITORS_SCHEMA, undefined, 2);
        if (await isVisible(ace, 5000)) {
            await ace.evaluate((el, j) => (window as any).ace.edit(el).setValue(j, -1), json);
        } else if (await isVisible(monaco, 5000)) {
            await page.evaluate(j => (window as any).monaco.editor.getModels()[0].setValue(j), json);
        } else {
            throw new Error('no code editor found on the schema JSON tab');
        }
        await page.waitForTimeout(1000);
        const synchronized = page.waitForResponse(x => x.url().includes(`/schemas/${schemaForEditors}/sync`) && x.request().method() === 'PUT');
        await page.getByRole('button', { name: 'Synchronize' }).click();
        await synchronized;
    } catch (e) {
        console.warn('editors schema seeding skipped:', (e as Error).message);
    }

    // --- Custom partitions (best-effort; needs a version that supports them) -------------------
    try {
        await seedPartitions(page);
    } catch (e) {
        console.warn('partitions seeding skipped:', (e as Error).message);
    }

    // --- App for the Quick Start Guides (best-effort; loads the template from GitHub) ----------
    try {
        await seedQuickStart(page);
    } catch (e) {
        console.warn('quick start seeding skipped:', (e as Error).message);
    }

    async function hasSchema(name: string) {
        const link = await schemasPage.getSchemaLink(name);
        return await link.root.waitFor({ timeout: 5000 }).then(() => true, () => false);
    }
});

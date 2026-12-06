/*
 * Seeds a dedicated, deterministic app for the documentation screenshots.
 *
 * Adapted from squidex/squidex -> tools/e2e/tests/visual/_setup.ts. It creates a fixed app with a
 * schema (title/count/active/text), a second schema with one field per editor, one content item, an
 * asset and a rule - so every capture run sees identical content and the screenshots stay stable.
 * Everything is created only once per database (names cannot be reused).
 */
import { readFile } from 'fs/promises';
import path from 'path';
import { test as setup } from '../given-login/_fixture';
import { writeJsonAsync } from '../utils';
import { EDITORS_SCHEMA } from './_editors';

setup('prepare docs app', async ({ page, appsPage, assetsPage, contentsPage, contentPage, rulesPage, rulePage, schemasPage, schemaPage }) => {
    setup.setTimeout(120_000);

    const appName = 'docs-screens';
    const schemaName = 'docs-schema';
    const schemaForEditors = 'docs-editors';

    await writeJsonAsync('docs', { appName, schemaName, schemaForEditors });

    await appsPage.goto();

    const hasApp = await page.getByRole('heading', { name: appName, exact: true }).isVisible();

    if (!hasApp) {
        await appsPage.createNewApp(appName);
    }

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

        await schemasPage.goto(appName);
    }

    if (!await hasSchema(schemaForEditors)) {
        const editorsDialog = await schemasPage.openSchemaDialog();
        await editorsDialog.enterName(schemaForEditors);
        await editorsDialog.save();
    }

    // Define a field for every editor via the JSON tab - faster and more stable than the wizard.
    await page.goto(`/app/${appName}/schemas/${schemaForEditors}?tab=json`);
    await page.locator('.ace_editor').waitFor({ state: 'visible' });
    await page.locator('.ace_editor').evaluate((element, json) => {
        (window as any).ace.edit(element).setValue(json, -1);
    }, JSON.stringify(EDITORS_SCHEMA, undefined, 2));

    await page.waitForTimeout(1000);

    const synchronized = page.waitForResponse(x => x.url().includes(`/schemas/${schemaForEditors}/sync`) && x.request().method() === 'PUT');
    await page.getByRole('button', { name: 'Synchronize' }).click();
    await synchronized;

    if (hasApp) {
        return;
    }

    await contentsPage.goto(appName, schemaName);
    await contentsPage.addContent();

    await page.locator('sqx-field-editor').first().getByRole('textbox').fill('Hello Squidex');
    await contentPage.savePublishAndClose();

    await assetsPage.goto(appName);
    await assetsPage.uploadFile({
        name: 'logo.png',
        buffer: await readFile(path.join(__dirname, '../../assets/logo-squared.png')),
        mimeType: 'image/png',
    });

    await assetsPage.getAssetCard('logo.png').then(x => x.root.waitFor({ state: 'visible' }));

    await rulesPage.goto(appName);
    await rulesPage.addRule();

    const triggerDialog = await rulePage.addTrigger();
    await triggerDialog.selectContentChangedTrigger();
    await triggerDialog.add();

    const stepDialog = await rulePage.addStep();
    await stepDialog.selectWebhookAction();
    await stepDialog.add();

    await rulePage.enterName('docs-rule');
    await rulePage.save();

    async function hasSchema(name: string) {
        const link = await schemasPage.getSchemaLink(name);

        return await link.root.waitFor({ timeout: 5000 }).then(() => true, () => false);
    }
});

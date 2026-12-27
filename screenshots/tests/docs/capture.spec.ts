/*
 * Captures every documentation screenshot declared in shots.ts.
 *
 * For each shot it navigates into the seeded app, waits for the network to settle, runs any
 * `prepare` steps (e.g. open a dialog), then writes the PNG into static/images together with a
 * `<name>.anchors.json` sidecar measured from the shot's `anchors` selectors.
 *
 * Writes real files in place (not Playwright snapshot comparisons), so the docs images are
 * regenerated directly. Run with `npm run capture`.
 */
import { expect, test } from './_fixture';
import { STATIC_IMAGES } from '../../playwright.config';
import { captureWithAnchors } from '../../lib/annotate';
import { shots } from '../../shots';

for (const shot of shots) {
    test(shot.name, async ({ page, appName }) => {
        const url = shot.url.startsWith('/') ? shot.url : `/app/${appName}/${shot.url}`;

        await page.goto(url);
        await page.waitForLoadState('networkidle');

        if (shot.prepare) {
            await shot.prepare(page);
        }

        const anchors = await captureWithAnchors(page, {
            name: shot.name,
            outDir: STATIC_IMAGES,
            anchors: shot.anchors,
            clip: shot.clip,
            pad: shot.pad,
            fullPage: shot.fullPage,
            mask: shot.mask?.(page),
            maskColor: '#dee2e6',
        });

        // Every declared anchor must have been found, otherwise the overlay would be misaligned.
        for (const id of Object.keys(shot.anchors ?? {})) {
            expect(anchors[id], `anchor '${id}' for ${shot.name} was not measured`).toBeTruthy();
        }
    });
}

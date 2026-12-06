/*
 * Captures a screenshot AND emits an "anchors" sidecar next to it.
 *
 * The anchors are the screen positions of elements, by id, expressed as percentages of the
 * captured image. Because they are measured from the SAME selectors, in the SAME run that
 * produces the PNG, the annotation overlay in the docs can never drift out of alignment with
 * the image: regenerate the screenshot and the anchors move with it. If a selector disappears
 * the run fails loudly, which is exactly the signal you want.
 *
 * The docs <Annotated> / <Callout> MDX components read these *.anchors.json files.
 */
import fs from 'fs/promises';
import path from 'path';
import { Locator, Page } from '@playwright/test';

export type AnchorMap = Record<string, string>;

export type Anchor = {
    // Centre of the element, as a percentage of the captured image.
    xPct: number;
    yPct: number;
    // Size of the element, as a percentage of the captured image (for drawing boxes).
    wPct: number;
    hPct: number;
};

// Extra space to keep around a clipped element, so the crop is not cut flush to the edge.
export type Pad = number | { top?: number; right?: number; bottom?: number; left?: number };

export type CaptureOptions = {
    // Output name under static/images, without extension, e.g. 'schemas/create-schema-dialog'.
    name: string;
    // Absolute path to the static/images folder.
    outDir: string;
    // id -> selector. Each becomes an entry in the <name>.anchors.json sidecar.
    anchors?: AnchorMap;
    // Capture only this element instead of the full page (tighter, more stable framing).
    clip?: string;
    // Padding (px) to add around the clipped element. Needs `clip`.
    pad?: Pad;
    // Full scrollable page (default true unless `clip` is set).
    fullPage?: boolean;
    // Dynamic regions to blur out so they do not cause noise between runs.
    mask?: Locator[];
};

type Box = { x: number; y: number; width: number; height: number };

function normalizePad(pad: Pad = 0) {
    if (typeof pad === 'number') return { top: pad, right: pad, bottom: pad, left: pad };
    return { top: pad.top ?? 0, right: pad.right ?? 0, bottom: pad.bottom ?? 0, left: pad.left ?? 0 };
}

// getBoundingClientRect() is viewport-relative; convert to document coordinates.
async function documentBox(page: Page, locator: Locator): Promise<Box> {
    const handle = locator.first();
    await handle.scrollIntoViewIfNeeded().catch(() => {});
    const b = await handle.boundingBox();
    if (!b) {
        throw new Error('Element is not visible, cannot measure its anchor box.');
    }
    const scroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
    return { x: b.x + scroll.x, y: b.y + scroll.y, width: b.width, height: b.height };
}

export async function captureWithAnchors(page: Page, options: CaptureOptions) {
    const { name, outDir, anchors = {}, clip, pad, mask = [] } = options;
    const fullPage = options.fullPage ?? !clip;

    const pngPath = path.join(outDir, `${name}.png`);
    const jsonPath = path.join(outDir, `${name}.anchors.json`);
    await fs.mkdir(path.dirname(pngPath), { recursive: true });

    // Work out the region that will actually be captured, in document coordinates.
    let region: Box;
    if (clip && pad) {
        // Element plus padding: capture a clip rectangle around the element, clamped to the viewport.
        const loc = page.locator(clip).first();
        await loc.scrollIntoViewIfNeeded().catch(() => {});
        const b = await loc.boundingBox();
        if (!b) throw new Error(`Clip element not visible: ${clip}`);
        const p = normalizePad(pad);
        const vp = page.viewportSize()!;
        const x = Math.max(0, b.x - p.left);
        const y = Math.max(0, b.y - p.top);
        const rect = {
            x, y,
            width: Math.min(vp.width, b.x + b.width + p.right) - x,
            height: Math.min(vp.height, b.y + b.height + p.bottom) - y,
        };
        await page.screenshot({ path: pngPath, clip: rect, animations: 'disabled', caret: 'hide', mask });
        const scroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
        region = { x: rect.x + scroll.x, y: rect.y + scroll.y, width: rect.width, height: rect.height };
    } else if (clip) {
        region = await documentBox(page, page.locator(clip));
        await page.locator(clip).first().screenshot({
            path: pngPath,
            animations: 'disabled',
            caret: 'hide',
            mask,
        });
    } else {
        const size = await page.evaluate(({ full }) => ({
            width: document.documentElement.clientWidth,
            height: full ? document.documentElement.scrollHeight : window.innerHeight,
        }), { full: fullPage });
        region = { x: 0, y: 0, width: size.width, height: size.height };
        await page.screenshot({
            path: pngPath,
            fullPage,
            animations: 'disabled',
            caret: 'hide',
            mask,
        });
    }

    // Measure every anchor relative to that region and write the sidecar.
    const out: Record<string, Anchor> = {};
    for (const [id, selector] of Object.entries(anchors)) {
        const b = await documentBox(page, page.locator(selector));
        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;
        const pct = (value: number) => Math.round(value * 100) / 100;
        out[id] = {
            xPct: pct(((cx - region.x) / region.width) * 100),
            yPct: pct(((cy - region.y) / region.height) * 100),
            wPct: pct((b.width / region.width) * 100),
            hPct: pct((b.height / region.height) * 100),
        };
    }

    await fs.writeFile(jsonPath, `${JSON.stringify(out, null, 2)}\n`, 'utf8');
    return out;
}

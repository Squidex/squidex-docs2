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
    // Where to draw the numbered badge, as a percentage of the captured image. Chosen at capture
    // time (see placeBadges) so it sits in empty space - clear of the element, other callouts, and
    // the page's own labels/controls - which the live DOM lets us test exactly. The docs component
    // just renders the badge here; it does no layout of its own.
    badge?: { xPct: number; yPct: number };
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

    const pathPng = path.join(outDir, `${name}.png`);
    const pathJson = path.join(outDir, `${name}.anchors.json`);
    await fs.mkdir(path.dirname(pathPng), { recursive: true });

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
        await page.screenshot({ path: pathPng, clip: rect, animations: 'disabled', caret: 'hide', mask });
        const scroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
        region = { x: rect.x + scroll.x, y: rect.y + scroll.y, width: rect.width, height: rect.height };
    } else if (clip) {
        region = await documentBox(page, page.locator(clip));
        await page.locator(clip).first().screenshot({
            path: pathPng,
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
            path: pathPng,
            fullPage,
            animations: 'disabled',
            caret: 'hide',
            mask,
        });
    }

    // Measure every anchor's element box (document coordinates), keeping declaration order.
    const boxes: Array<{ id: string; box: Box }> = [];
    for (const [id, selector] of Object.entries(anchors)) {
        boxes.push({ id, box: await documentBox(page, page.locator(selector)) });
    }

    // Decide, in the live DOM, where each badge goes: just outside its element, in empty space
    // clear of other callouts, their badges, and the page's own labels and controls.
    const badgeCenters = await placeBadges(page, region, boxes.map(b => b.box));

    const out: Record<string, Anchor> = {};
    const pct = (value: number) => Math.round(value * 100) / 100;
    boxes.forEach(({ id, box: b }, i) => {
        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;
        const badge = badgeCenters[i];
        out[id] = {
            xPct: pct(((cx - region.x) / region.width) * 100),
            yPct: pct(((cy - region.y) / region.height) * 100),
            wPct: pct((b.width / region.width) * 100),
            hPct: pct((b.height / region.height) * 100),
            badge: {
                xPct: pct(((badge.x - region.x) / region.width) * 100),
                yPct: pct(((badge.y - region.y) / region.height) * 100),
            },
        };
    });

    await fs.writeFile(pathJson, `${JSON.stringify(out, null, 2)}\n`, 'utf8');
    return out;
}

type Point = { x: number; y: number };
type Rect = { x0: number; y0: number; x1: number; y1: number };

// Badge footprint used for placement. A touch larger than the rendered 24px badge, because the docs
// display the image a little smaller than it is captured, so the badge is relatively bigger there.
const BADGE_SIZE_PX = 28;
// Clearance kept between the badge and the element's corner it sits on.
const BADGE_GAP_PX = 1;
// Overlap cost per pixel. Covering a control, label, anchor or heading is heavily penalised; covering
// ordinary body text is only a last resort, and leaving the captured image is worst of all.
const WEIGHT_IMPORTANT = 1000;
const WEIGHT_TEXT = 1;
const WEIGHT_OUT_OF_BOUNDS = 10000;

/*
 * Choose a badge position for each anchor element, in the live DOM.
 *
 * Each badge sits just OUTSIDE one of the element's four corners. We try the corners in a fixed
 * preference order - top-right, bottom-left, top-left, bottom-right - and keep the one whose badge
 * overlaps the least, weighting the page's own content by how bad it is to cover: inputs, labels,
 * buttons, anchors and headings are the worst, ordinary text is cheap, and spilling off the captured
 * image is worst of all. Earlier corners win ties. Only the live DOM knows where all that content is,
 * which is why this runs here rather than in the docs component.
 *
 * Returns the chosen badge centres in document coordinates, in the same order as `boxes`.
 */
async function placeBadges(page: Page, region: Box, boxes: Box[]): Promise<Point[]> {
    if (boxes.length === 0) {
        return [];
    }
    return page.evaluate(
        ({ region, boxes, badgePx, gap, weightImportant, weightText, weightOutOfBounds }) => {
            const scroll = { x: window.scrollX, y: window.scrollY };

            const intersectArea = (a: Rect, b: Rect) => {
                const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
                const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
                return w > 0 && h > 0 ? w * h : 0;
            };

            // Region in viewport coords, to test which elements fall inside the shot.
            const rv = {
                left: region.x - scroll.x,
                top: region.y - scroll.y,
                right: region.x - scroll.x + region.width,
                bottom: region.y - scroll.y + region.height,
            };
            const regionRect: Rect = { x0: region.x, y0: region.y, x1: region.x + region.width, y1: region.y + region.height };

            // The page's own content, each weighted by how bad it is to cover. Text uses a Range so we
            // get the glyphs' tight box, not the full-width block that holds them.
            const obstacles: Array<{ rect: Rect; weight: number }> = [];
            const tagsImportant = ['input', 'button', 'select', 'textarea', 'a', 'label', 'legend', 'th', 'summary', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
            const tagsControl = ['input', 'button', 'select', 'textarea', 'a'];
            const toRect = (left: number, top: number, w: number, h: number): Rect | null =>
                w <= 0 || h <= 0 ? null : { x0: left + scroll.x, y0: top + scroll.y, x1: left + w + scroll.x, y1: top + h + scroll.y };
            document.querySelectorAll('*').forEach(el => {
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) {
                    return;
                }
                if (r.right <= rv.left || r.left >= rv.right || r.bottom <= rv.top || r.top >= rv.bottom) {
                    return;
                }
                const tag = el.tagName.toLowerCase();
                if (tagsControl.includes(tag)) {
                    const rect = toRect(r.left, r.top, r.width, r.height);
                    if (rect) {
                        obstacles.push({ rect, weight: weightImportant });
                    }
                    return;
                }
                const ownText = Array.from(el.childNodes).some(
                    node => node.nodeType === 3 && (node.textContent || '').trim().length > 0,
                );
                if (!ownText) {
                    return;
                }
                const range = document.createRange();
                range.selectNodeContents(el);
                const tr = range.getBoundingClientRect();
                const rect = toRect(tr.left, tr.top, tr.width, tr.height);
                if (rect) {
                    obstacles.push({ rect, weight: tagsImportant.includes(tag) ? weightImportant : weightText });
                }
            });

            const half = badgePx / 2;
            const off = gap + half;
            const badgeArea = badgePx * badgePx;

            return boxes.map(b => {
                const l = b.x;
                const r = b.x + b.width;
                const t = b.y;
                const bottom = b.y + b.height;

                // Corner centres, just outside the element, in preference order.
                const corners: Point[] = [
                    { x: r + off, y: t - off }, // top-right
                    { x: l - off, y: bottom + off }, // bottom-left
                    { x: l - off, y: t - off }, // top-left
                    { x: r + off, y: bottom + off }, // bottom-right
                ];

                let best: { cost: number; point: Point } | null = null;
                for (const point of corners) {
                    const rect: Rect = { x0: point.x - half, y0: point.y - half, x1: point.x + half, y1: point.y + half };
                    let cost = (badgeArea - intersectArea(rect, regionRect)) * weightOutOfBounds;
                    for (const o of obstacles) {
                        cost += o.weight * intersectArea(rect, o.rect);
                    }
                    if (!best || cost < best.cost) {
                        best = { cost, point };
                    }
                }

                const center = best!.point;
                // Placed badges become important obstacles, so later badges do not cover them.
                obstacles.push({ rect: { x0: center.x - half, y0: center.y - half, x1: center.x + half, y1: center.y + half }, weight: weightImportant });
                return center;
            });
        },
        {
            region,
            boxes,
            badgePx: BADGE_SIZE_PX,
            gap: BADGE_GAP_PX,
            weightImportant: WEIGHT_IMPORTANT,
            weightText: WEIGHT_TEXT,
            weightOutOfBounds: WEIGHT_OUT_OF_BOUNDS,
        },
    );
}

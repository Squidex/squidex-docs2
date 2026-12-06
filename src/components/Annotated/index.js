/*
 * <Annotated> / <Callout> - overlay numbered callouts and highlight boxes on a screenshot.
 *
 * Two ways to position a callout:
 *
 *  1. Generated anchors (Squidex-UI screenshots). The capture tool writes a `<name>.anchors.json`
 *     next to the image; import it and pass it as `anchors`, then reference ids:
 *
 *       import shot from '@site/static/images/rules/rule-builder.anchors.json';
 *
 *       <Annotated src="/images/rules/rule-builder.png" anchors={shot}>
 *         <Callout n="1" anchor="addTrigger">Pick a trigger</Callout>
 *         <Callout n="2" anchor="addStep" box>Add an action</Callout>
 *       </Annotated>
 *
 *     Positions regenerate with the image, so they never drift. The badge position itself is also
 *     chosen at capture time (see screenshots/lib/annotate.ts): the capture tool has the live DOM,
 *     so it places each badge in empty space, clear of the element, the other badges and the page's
 *     own labels. This component just renders the stored badge point - it does no layout.
 *
 *  2. Manual coordinates (external console screenshots - Azure, GCP, ... - which have no DOM to
 *     measure). Give a percentage position directly; the badge is centred on that point:
 *
 *       <Annotated src="/images/azure/create-web-app.png">
 *         <Callout n="1" at="24% 61%">Choose the Docker option</Callout>
 *       </Annotated>
 *
 * Pass `box` to outline the element (handy for inputs). The callout TEXT stays in Markdown either
 * way, so it is searchable and translatable.
 */
import React, { createContext, useContext } from 'react';
import styles from './styles.module.css';

const AnchorsContext = createContext({});

export function Annotated({ src, anchors = {}, alt = '', width, className, children }) {
    return (
        <figure className={`${styles.annotated} ${className || ''}`} style={width ? { maxWidth: width } : undefined}>
            <div className={styles.frame}>
                <img className={styles.image} src={src} alt={alt} loading="lazy" />
                <AnchorsContext.Provider value={anchors}>
                    <div className={styles.overlay}>{children}</div>
                </AnchorsContext.Provider>
            </div>
        </figure>
    );
}

function resolve(anchors, { anchor, at, x, y }) {
    if (anchor) {
        const a = anchors[anchor];
        if (!a) {
            // Loud in dev, harmless in prod: a missing anchor usually means the image was
            // regenerated and this id no longer exists.
            if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'production') {
                // eslint-disable-next-line no-console
                console.warn(`[Annotated] unknown anchor "${anchor}"`);
            }
            return null;
        }
        return {
            xPct: a.xPct,
            yPct: a.yPct,
            wPct: a.wPct,
            hPct: a.hPct,
            // The capture tool stores where the badge should sit; fall back to the element centre
            // for older sidecars that predate badge placement.
            badge: a.badge || { xPct: a.xPct, yPct: a.yPct },
        };
    }
    if (at) {
        const [ax, ay] = at.split(/\s+/).map(s => parseFloat(s));
        return { xPct: ax, yPct: ay, badge: { xPct: ax, yPct: ay } };
    }
    if (x != null && y != null) {
        const px = parseFloat(x);
        const py = parseFloat(y);
        return { xPct: px, yPct: py, badge: { xPct: px, yPct: py } };
    }
    return null;
}

export function Callout({ anchor, at, x, y, n, box = false, children }) {
    const anchors = useContext(AnchorsContext);
    const pos = resolve(anchors, { anchor, at, x, y });
    if (!pos) {
        return null;
    }

    const elements = [];

    if (box && pos.wPct != null && pos.hPct != null) {
        elements.push(
            <span
                key="box"
                className={styles.box}
                style={{
                    left: `${pos.xPct - pos.wPct / 2}%`,
                    top: `${pos.yPct - pos.hPct / 2}%`,
                    width: `${pos.wPct}%`,
                    height: `${pos.hPct}%`,
                }}
            />,
        );
    }

    elements.push(
        <span
            key="badge"
            className={styles.badge}
            style={{ left: `${pos.badge.xPct}%`, top: `${pos.badge.yPct}%` }}
            title={typeof children === 'string' ? children : undefined}
        >
            {n}
        </span>,
    );

    return <>{elements}</>;
}

export default Annotated;

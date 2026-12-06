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
 *     Positions regenerate with the image, so they never drift.
 *
 *  2. Manual coordinates (external console screenshots - Azure, GCP, ... - which have no DOM to
 *     measure). Give a percentage position directly:
 *
 *       <Annotated src="/images/azure/create-web-app.png">
 *         <Callout n="1" at="24% 61%">Choose the Docker option</Callout>
 *       </Annotated>
 *
 * The callout TEXT stays in Markdown either way, so it is searchable and translatable.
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
        return { xPct: a.xPct, yPct: a.yPct, wPct: a.wPct, hPct: a.hPct };
    }
    if (at) {
        const [ax, ay] = at.split(/\s+/).map(s => parseFloat(s));
        return { xPct: ax, yPct: ay };
    }
    if (x != null && y != null) {
        return { xPct: parseFloat(x), yPct: parseFloat(y) };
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
            style={{ left: `${pos.xPct}%`, top: `${pos.yPct}%` }}
            title={typeof children === 'string' ? children : undefined}
        >
            {n}
        </span>,
    );

    return <>{elements}</>;
}

export default Annotated;

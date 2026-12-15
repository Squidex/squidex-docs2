/*
 * Seeds a separate app with a custom partition, so the screenshots of the other features, for example
 * the list of languages, do not change. The data matches the examples on the Custom Partitions page.
 */
import { Page } from '@playwright/test';

const APP_NAME = 'docs-partitions';
const SCHEMA_NAME = 'pages';
const PARTITION_KEY = 'regional';

const DIMENSIONS = [
    { key: 'language', isLanguage: true },
    {
        key: 'market',
        name: 'Market',
        values: [
            { key: 'de', name: 'Germany' },
            { key: 'at', name: 'Austria', fallback: ['de'] },
            { key: 'ch', name: 'Switzerland' },
        ],
    },
];

const SCHEMA = {
    name: SCHEMA_NAME,
    isPublished: true,
    fields: [
        { name: 'slogan', partitioning: PARTITION_KEY, properties: { fieldType: 'String', label: 'Slogan' } },
    ],
};

const CONTENT = {
    slogan: {
        '*': 'Welcome',
        'market=ch': 'Welcome to Switzerland',
        'language=de': 'Willkommen',
        'language=de;market=ch': 'Grüezi',
    },
};

export async function seedPartitions(page: Page) {
    // The UI uses bearer tokens, therefore we reuse the token of its own requests.
    const requestPromise = page.waitForRequest(x => x.url().includes('/api/') && !!x.headers()['authorization']);
    await page.goto('/app');

    const headers = { authorization: (await requestPromise).headers()['authorization'] };

    const apps = await send('get', 'apps') as { name: string }[];
    if (!apps.some(x => x.name === APP_NAME)) {
        await send('post', 'apps', { name: APP_NAME });
        await send('post', `apps/${APP_NAME}/languages`, { language: 'de' });
    }

    const partitions = await send('get', `apps/${APP_NAME}/partitions`) as { items: { key: string }[] };
    if (!partitions.items.some(x => x.key === PARTITION_KEY)) {
        await send('post', `apps/${APP_NAME}/partitions`, { key: PARTITION_KEY, name: 'Regional' });
        await send('put', `apps/${APP_NAME}/partitions/${PARTITION_KEY}`, { name: 'Regional', dimensions: DIMENSIONS });
    }

    const schemas = await send('get', `apps/${APP_NAME}/schemas`) as { items: { name: string }[] };
    if (!schemas.items.some(x => x.name === SCHEMA_NAME)) {
        await send('post', `apps/${APP_NAME}/schemas`, SCHEMA);
    }

    const contents = await send('get', `content/${APP_NAME}/${SCHEMA_NAME}`) as { total: number };
    if (contents.total === 0) {
        await send('post', `content/${APP_NAME}/${SCHEMA_NAME}?publish=true`, CONTENT);
    }

    async function send(method: 'get' | 'post' | 'put', path: string, data?: object) {
        const response = await page.request[method](`/api/${path}`, { headers, data });
        if (!response.ok()) {
            throw new Error(`${method} ${path} failed with ${response.status()}: ${await response.text()}`);
        }

        return await response.json() as unknown;
    }
}

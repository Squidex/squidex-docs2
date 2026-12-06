/*
 * Squidex Headless CMS
 *
 * @license
 * Copyright (c) Squidex UG (haftungsbeschränkt). All rights reserved.
 */

import { test as base } from '../_fixture';

// Vendored from squidex/squidex tools/e2e, with credentials read from the environment
// (E2E_USER / E2E_PASSWORD) so real logins are never committed. The defaults match the
// main repo's local dev seed.
type LoginFixture = {
    userEmail: string;
    userPassword: string;
};

export const test = base.extend<LoginFixture>({
    userEmail: [
        process.env.E2E_USER || 'hello@squidex.io',
        { option: true },
    ],
    userPassword: [
        process.env.E2E_PASSWORD || '1q2w3e$R',
        { option: true },
    ],
});

export { expect } from '@playwright/test';


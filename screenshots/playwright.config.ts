import path from 'path';
import { defineConfig, devices } from '@playwright/test';

// Where login state (auth cookies) is cached between projects, so we log in only once.
export const STORAGE_STATE = path.join(__dirname, 'playwright/.auth/user.json');

// Scratch area for the seeded app/schema names, shared between the setup and capture projects.
export const TEMPORARY_PATH = path.join(__dirname, 'playwright/.temp');

// The docs repo's image folder. Screenshots and their *.anchors.json sidecars are written here,
// in place, so the Markdown keeps referencing the same /images/... paths.
export const STATIC_IMAGES = path.join(__dirname, '..', 'static', 'images');

// A fixed, high-DPI desktop viewport so every shot has identical, crisp dimensions.
const VIEWPORT = { width: 1280, height: 800 };

/**
 * Mirrors squidex/squidex -> tools/e2e/playwright.config.ts, trimmed to the projects the docs need:
 *   login       -> logs in once, saves STORAGE_STATE
 *   docs-setup  -> seeds a dedicated, deterministic app/schema/content (depends on login)
 *   capture     -> navigates the seeded app and writes the doc screenshots (depends on docs-setup)
 *
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
    testDir: './tests',
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: 0,
    workers: 1,
    reporter: process.env.CI ? 'list' : 'html',
    use: {
        baseURL: process.env.BASE__URL || 'https://localhost:5001',
        ignoreHTTPSErrors: true,
        trace: 'off',
        screenshot: 'off',
        viewport: VIEWPORT,
        deviceScaleFactor: 2,
        // A light, reduced-motion, fixed-locale context keeps shots deterministic.
        colorScheme: (process.env.COLOR_SCHEME as 'light' | 'dark') || 'light',
        locale: 'en-US',
        timezoneId: 'UTC',
    },
    projects: [
        {
            name: 'login',
            testMatch: 'tests/given-login/_setup.ts',
        },
        {
            name: 'docs-setup',
            testMatch: 'tests/docs/_setup.ts',
            dependencies: ['login'],
            use: { storageState: STORAGE_STATE },
        },
        {
            name: 'capture',
            testMatch: 'tests/docs/capture.spec.ts',
            dependencies: ['docs-setup'],
            use: {
                ...devices['Desktop Chrome'],
                viewport: VIEWPORT,
                deviceScaleFactor: 2,
                storageState: STORAGE_STATE,
            },
        },
    ],
});

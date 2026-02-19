// ABOUTME: Playwright config for E2E testing the bootstrap learning site
// ABOUTME: Runs against a local HTTP server serving the site/ directory

import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './tests/e2e',
    webServer: {
        command: 'python3 -m http.server 8080 --directory site',
        port: 8080,
        reuseExistingServer: true,
    },
    use: {
        baseURL: 'http://localhost:8080',
    },
});

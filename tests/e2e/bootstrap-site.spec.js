// ABOUTME: E2E tests for the bootstrap interactive learning site
// ABOUTME: Tests navigation, simulations, quiz functionality, and responsiveness

import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
    test('page loads with all 11 sections', async ({ page }) => {
        await page.goto('/');
        const sections = await page.locator('main section').count();
        expect(sections).toBe(11);
    });

    test('sidebar has 11 navigation links', async ({ page }) => {
        await page.goto('/');
        const navLinks = await page.locator('#sidebar a').count();
        expect(navLinks).toBe(11);
    });

    test('sidebar highlights active section on scroll', async ({ page }) => {
        await page.goto('/');
        await page.locator('#confidence-intervals').scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        const activeLink = page.locator('#sidebar a.active');
        await expect(activeLink).toHaveAttribute('href', '#confidence-intervals');
    });

    test('sidebar links scroll to sections', async ({ page }) => {
        await page.goto('/');
        await page.click('#sidebar a[href="#quiz"]');
        await page.waitForTimeout(1000);
        await expect(page.locator('#quiz')).toBeInViewport();
    });
});

test.describe('Simulation A - Traditional CI', () => {
    test('generate button creates data visualization', async ({ page }) => {
        await page.goto('/');
        await page.locator('#traditional-ci').scrollIntoViewIfNeeded();
        await page.click('#sim-a-generate');
        await page.waitForTimeout(500);
        const circles = await page.locator('#sim-a-viz circle').count();
        expect(circles).toBeGreaterThan(0);
    });

    test('custom data input works', async ({ page }) => {
        await page.goto('/');
        await page.locator('#traditional-ci').scrollIntoViewIfNeeded();
        await page.fill('#sim-a-input', '10, 20, 30, 40, 50');
        await page.click('#sim-a-use-input');
        await page.waitForTimeout(500);
        const circles = await page.locator('#sim-a-viz circle').count();
        expect(circles).toBe(5);
    });
});

test.describe('Simulation B - Bootstrap Resampler', () => {
    test('resample button starts bootstrap process', async ({ page }) => {
        await page.goto('/');
        await page.locator('#simulation').scrollIntoViewIfNeeded();
        await page.click('#sim-b-resample');
        await page.waitForTimeout(3000);
        // Should have histogram bars forming
        const bars = await page.locator('#sim-b-viz rect').count();
        expect(bars).toBeGreaterThan(0);
    });

    test('reset button clears visualization', async ({ page }) => {
        await page.goto('/');
        await page.locator('#simulation').scrollIntoViewIfNeeded();
        await page.click('#sim-b-resample');
        await page.waitForTimeout(1000);
        await page.click('#sim-b-reset');
        await page.waitForTimeout(500);
        // Comparison should be cleared
        const compText = await page.locator('#sim-b-comparison').textContent();
        expect(compText.trim()).toBe('');
    });
});

test.describe('Simulation C - Skewed Data', () => {
    test('normal data button generates visualization', async ({ page }) => {
        await page.goto('/');
        await page.locator('#when-to-use').scrollIntoViewIfNeeded();
        await page.click('#sim-c-normal');
        await page.waitForTimeout(500);
        const rects = await page.locator('#sim-c-viz rect').count();
        expect(rects).toBeGreaterThan(0);
    });

    test('skewed data button generates visualization', async ({ page }) => {
        await page.goto('/');
        await page.locator('#when-to-use').scrollIntoViewIfNeeded();
        await page.click('#sim-c-skewed');
        await page.waitForTimeout(500);
        const rects = await page.locator('#sim-c-viz rect').count();
        expect(rects).toBeGreaterThan(0);
    });
});

test.describe('Simulation D - Sample Size', () => {
    test('slider generates visualization on page load', async ({ page }) => {
        await page.goto('/');
        await page.waitForTimeout(1000);
        const rects = await page.locator('#sim-d-viz rect').count();
        expect(rects).toBeGreaterThan(0);
    });
});

test.describe('Quiz', () => {
    test('quiz shows first question on load', async ({ page }) => {
        await page.goto('/');
        await page.locator('#quiz').scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        const questionText = await page.locator('#quiz-question').textContent();
        expect(questionText.length).toBeGreaterThan(10);
    });

    test('selecting answer shows feedback', async ({ page }) => {
        await page.goto('/');
        await page.locator('#quiz').scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        await page.locator('.quiz-option').first().click();
        await expect(page.locator('#quiz-feedback')).toBeVisible();
    });

    test('next button advances to second question', async ({ page }) => {
        await page.goto('/');
        await page.locator('#quiz').scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        await page.locator('.quiz-option').first().click();
        await page.click('#quiz-next');
        const questionText = await page.locator('#quiz-question').textContent();
        expect(questionText).toContain('2.');
    });
});

test.describe('Responsive', () => {
    test('mobile viewport shows hamburger menu', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 667 });
        await page.goto('/');
        await expect(page.locator('#hamburger')).toBeVisible();
    });

    test('hamburger opens sidebar on mobile', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 667 });
        await page.goto('/');
        await page.click('#hamburger');
        await expect(page.locator('#sidebar')).toHaveClass(/open/);
    });
});

test.describe('Diagrams', () => {
    test('all 13 SVG diagrams are present', async ({ page }) => {
        await page.goto('/');
        const diagrams = await page.locator('img.diagram').count();
        expect(diagrams).toBe(13);
    });

    test('first diagram has proper alt text', async ({ page }) => {
        await page.goto('/');
        const firstDiagram = page.locator('img.diagram').first();
        const alt = await firstDiagram.getAttribute('alt');
        expect(alt.length).toBeGreaterThan(10);
    });
});

test.describe('Content', () => {
    test('all sections have content (no placeholders)', async ({ page }) => {
        await page.goto('/');
        const sections = page.locator('main section');
        const count = await sections.count();
        for (let i = 0; i < count; i++) {
            const text = await sections.nth(i).textContent();
            expect(text).not.toContain('Content placeholder');
        }
    });
});

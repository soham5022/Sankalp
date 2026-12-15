import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const SCREENSHOT_DIR = resolve(process.cwd(), 'qa/screenshots')
mkdirSync(SCREENSHOT_DIR, { recursive: true })

async function assertNoHorizontalOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > window.innerWidth + 1
  })
  expect(overflow, `Horizontal overflow detected on ${label}`).toBe(false)
}

async function assertImagesLoaded(page: Page, label: string) {
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll('img'))
    await Promise.all(
      imgs.map(async (img) => {
        if (img.getAttribute('loading') === 'lazy') return
        if (!img.complete) {
          await new Promise<void>((resolve) => {
            img.addEventListener('load', () => resolve(), { once: true })
            img.addEventListener('error', () => resolve(), { once: true })
          })
        }
        await img.decode().catch(() => {})
      }),
    )
  })
  const broken = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'))
    return imgs
      .filter((img) => img.getAttribute('loading') !== 'lazy' && img.naturalWidth === 0)
      .map((img) => img.getAttribute('src'))
  })
  expect(broken, `Broken images detected on ${label}`).toEqual([])
}

test.describe('Sankalp Phase 1 E2E & Visual QA Suite', () => {
  test('navigates all core routes, validates interactions, checks responsiveness, and captures QA screenshots', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text())
      }
    })

    // 1. Desktop Landing Page (1440x900)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page).toHaveTitle(/Sankalp/)
    await expect(
      page.getByRole('heading', {
        name: /Every great journey begins with a Sankalp\./i,
      }),
    ).toBeVisible()
    await assertNoHorizontalOverflow(page, 'Landing 1440px')
    await assertImagesLoaded(page, 'Landing 1440px')
    await page.locator('.recharts-bar-rectangle').first().waitFor({ state: 'visible' })
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'landing-full.png'),
      fullPage: true,
    })

    // Test Landing empty state toggle inside Section 5
    await page.getByRole('tab', { name: 'New Learner Empty State' }).click()
    await expect(
      page.getByText(/Your learning journey starts here\./i),
    ).toBeVisible()
    await page.getByRole('tab', { name: 'Sample Progress' }).click()

    // Test keyboard navigation on nav link
    await page.keyboard.press('Tab')

    // 2. Login Page & Form Validation
    await page.goto('/login')
    await expect(
      page.getByRole('heading', { name: /Welcome back to Sankalp/i }),
    ).toBeVisible()
    await page
      .getByRole('button', { name: /Continue to Preview Workspace/i })
      .click()
    await expect(page.getByText(/Enter a valid email address\./i)).toBeVisible()
    await assertNoHorizontalOverflow(page, 'Login 1440px')
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'login.png'),
      fullPage: true,
    })

    // 3. Signup Page
    await page.goto('/signup')
    await expect(
      page.getByRole('heading', { name: /Create your Sankalp account/i }),
    ).toBeVisible()
    await assertNoHorizontalOverflow(page, 'Signup 1440px')
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'signup.png'),
      fullPage: true,
    })

    // 4. Forgot Password & Onboarding
    await page.goto('/forgot-password')
    await expect(
      page.getByRole('heading', { name: /Reset your password/i }),
    ).toBeVisible()

    await page.goto('/onboarding')
    await expect(
      page.getByRole('heading', { name: /Personalize your workspace/i }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(
      page.getByRole('heading', { name: /What are you focusing on\?/i }),
    ).toBeVisible()

    // 5. Desktop Dashboard (/app) & Sidebar Collapse
    await page.goto('/app')
    await expect(
      page.getByRole('heading', {
        name: /Your personal space to learn consistently and build momentum\./i,
      }),
    ).toBeVisible()
    await assertNoHorizontalOverflow(page, 'Dashboard 1440px')
    await assertImagesLoaded(page, 'Dashboard 1440px')
    await page.locator('.recharts-bar-rectangle').first().waitFor({ state: 'visible' })
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'dashboard-desktop.png'),
      fullPage: true,
    })

    // Sidebar collapse toggle
    await page.getByRole('button', { name: 'Collapse sidebar' }).click()
    await expect(
      page.getByRole('button', { name: 'Expand sidebar' }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Expand sidebar' }).click()

    // Start Study Session dialog interaction
    await page.getByRole('button', { name: 'Start Study Session' }).click()
    await expect(
      page.getByRole('dialog', { name: /Focus Study Session/i }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Close dialog' }).click()

    // Empty state toggle inside Dashboard
    await page.getByRole('button', { name: 'Preview Empty State' }).click()
    await expect(
      page.getByText(/Your learning journey starts here\./i),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Load Sample Data' }).click()

    // 6. My Learning (/app/learning) & Add Subject Dialog
    await page.goto('/app/learning')
    await expect(
      page.getByRole('heading', { name: /^My Learning$/i }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Add Subject' }).click()
    await page
      .getByLabel(/Subject or Course Title/i)
      .fill('Operating Systems (Sem 5)')
    await page.getByRole('button', { name: 'Add to Workspace' }).click()
    await expect(
      page.getByRole('heading', { name: /Operating Systems \(Sem 5\)/i }),
    ).toBeVisible()
    await assertNoHorizontalOverflow(page, 'My Learning 1440px')
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'my-learning.png'),
      fullPage: true,
    })

    // 7. Topic Details (/app/topics/dsa-arrays-fundamentals)
    await page.goto('/app/topics/dsa-arrays-fundamentals')
    await expect(
      page.getByRole('heading', {
        name: /Arrays — Fundamentals & Complexity/i,
      }),
    ).toBeVisible()
    await assertNoHorizontalOverflow(page, 'Topic Details 1440px')
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'topic-details.png'),
      fullPage: true,
    })

    // 8. Check all remaining supporting routes load cleanly without errors
    const supportingRoutes = [
      '/app/roadmaps',
      '/app/subjects/dsa',
      '/app/subjects/dsa/modules/dsa-arrays',
      '/app/planner',
      '/app/tasks',
      '/app/revision',
      '/app/projects',
      '/app/notes',
      '/app/analytics',
      '/app/settings',
      '/app/profile',
      '/app/help',
      '/status',
      '/privacy',
      '/terms',
    ]
    for (const route of supportingRoutes) {
      await page.goto(route)
      await assertNoHorizontalOverflow(page, `${route} 1440px`)
    }

    // 9. Responsive Viewport Checks (360px, 390px, 768px, 1024px, 1920px)
    const viewports = [
      { width: 360, height: 800, name: '360px' },
      { width: 390, height: 844, name: '390px' },
      { width: 768, height: 1024, name: '768px' },
      { width: 1024, height: 768, name: '1024px' },
      { width: 1920, height: 1080, name: '1920px' },
    ]

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto('/')
      await assertNoHorizontalOverflow(page, `Landing ${vp.name}`)
      await page.goto('/app')
      await assertNoHorizontalOverflow(page, `Dashboard ${vp.name}`)
    }

    // Mobile Dashboard screenshot (390x844) + Mobile drawer test
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/app')
    await expect(
      page.getByRole('button', { name: 'Open navigation menu' }),
    ).toBeVisible()
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'dashboard-mobile.png'),
      fullPage: true,
    })
    await page.getByRole('button', { name: 'Open navigation menu' }).click()
    await expect(
      page.getByRole('dialog', { name: 'Mobile workspace navigation' }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Close navigation drawer' }).click()

    expect(consoleErrors).toEqual([])
  })
})

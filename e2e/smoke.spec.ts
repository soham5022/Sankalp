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
          await new Promise<void>((resolveLoad) => {
            img.addEventListener('load', () => resolveLoad(), { once: true })
            img.addEventListener('error', () => resolveLoad(), { once: true })
          })
        }
        await img.decode().catch(() => { })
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

test.describe('Sankalp Phase 2 Auth, Guard & Refined UI E2E Suite', () => {
  test('verifies full-width landing, auth forms, protected route redirects, demo showcase, responsiveness, and captures QA screenshots', async ({
    page,
  }) => {
    // This full-site test captures multiple desktop and mobile layouts.
    test.setTimeout(150_000)
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text())
      }
    })
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message)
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
    await assertImagesLoaded(page, 'Landing 1440px')
    await page.locator('.recharts-bar-rectangle').first().waitFor({ state: 'visible' })
    await assertNoHorizontalOverflow(page, 'Landing 1440px')
    const desktopHeight = await page.evaluate(
      () => document.documentElement.scrollHeight,
    )
    expect(desktopHeight).toBeLessThan(5500)
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'landing-full.png'),
      fullPage: true,
    })

    // Test Landing empty state toggle inside Section 2 bento card
    await page.getByRole('tab', { name: 'New Learner' }).click()
    await expect(
      page.getByText(/Your learning journey starts here\./i),
    ).toBeVisible()
    await page.getByRole('tab', { name: 'Demo Preview' }).click()

    // Test keyboard navigation on nav link
    await page.keyboard.press('Tab')

    // 2. Protected route redirects when unauthenticated
    for (const protectedPath of [
      '/app',
      '/app/learning',
      '/app/roadmaps',
      '/app/planner',
      '/app/tasks',
      '/app/subjects/demo-id',
      '/app/topics/demo-topic',
      '/admin',
      '/onboarding',
    ]) {
      await page.goto(protectedPath)
      await expect(page).toHaveURL(/\/login/)
      await expect(
        page.getByRole('heading', { name: /Welcome back to Sankalp/i }),
      ).toBeVisible()
    }

    // 3. Login Page & Form Validation
    await page.goto('/login')
    await expect(
      page.getByRole('heading', { name: /Welcome back to Sankalp/i }),
    ).toBeVisible()
    await page.getByRole('button', { name: /^Sign In$/i }).click()
    await expect(page.getByText(/Enter a valid email address\./i)).toBeVisible()
    await assertNoHorizontalOverflow(page, 'Login 1440px')
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'login.png'),
      fullPage: true,
    })

    // 4. Signup Page & Password Strength
    await page.goto('/signup')
    await expect(
      page.getByRole('heading', { name: /Create your Sankalp account/i }),
    ).toBeVisible()
    await page.getByLabel(/^Password$/i).fill('StrongPass1!')
    await expect(page.getByText(/Password strength: Strong/i)).toBeVisible()
    await assertNoHorizontalOverflow(page, 'Signup 1440px')
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'signup.png'),
      fullPage: true,
    })

    // 5. Forgot Password, Reset Password expired state & Unauthorized page
    await page.goto('/forgot-password')
    await expect(
      page.getByRole('heading', { name: /Reset your password/i }),
    ).toBeVisible()

    await page.goto(
      '/reset-password?error_description=Email+link+is+invalid+or+has+expired',
    )
    await expect(
      page.getByRole('heading', { name: /Recovery link expired or invalid/i }),
    ).toBeVisible()

    await page.goto('/unauthorized')
    await expect(
      page.getByRole('heading', { name: /Access Restricted/i }),
    ).toBeVisible()

    // 6. Desktop Demo Dashboard (/demo) & Sidebar Collapse
    await page.goto('/demo')
    await expect(
      page.getByRole('heading', {
        name: /Your personal space to learn consistently and build momentum\./i,
      }),
    ).toBeVisible()
    await assertImagesLoaded(page, 'Demo Dashboard 1440px')
    await page.locator('.recharts-bar-rectangle').first().waitFor({ state: 'visible' })
    await assertNoHorizontalOverflow(page, 'Demo Dashboard 1440px')
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'dashboard-desktop.png'),
      fullPage: true,
    })

    await page.getByRole('button', { name: 'Collapse sidebar' }).click()
    await expect(
      page.getByRole('button', { name: 'Expand sidebar' }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Expand sidebar' }).click()

    await page.getByRole('button', { name: 'Start Study Session' }).click()
    await expect(
      page.getByRole('dialog', { name: /Focus Study Session/i }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Close dialog' }).click()

    await page.getByRole('button', { name: 'Preview Empty State' }).click()
    await expect(
      page.getByText(/Your learning journey starts here\./i),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Load Sample Data' }).click()

    // 7. Demo My Learning (/demo/learning) & Add Subject Dialog
    await page.goto('/demo/learning')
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
    await assertNoHorizontalOverflow(page, 'Demo My Learning 1440px')
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'my-learning.png'),
      fullPage: true,
    })

    // 8. Demo Topic Details (/demo/topics/dsa-arrays-fundamentals)
    await page.goto('/demo/topics/dsa-arrays-fundamentals')
    await expect(
      page.getByRole('heading', {
        name: /Arrays — Fundamentals & Complexity/i,
      }),
    ).toBeVisible()
    await assertNoHorizontalOverflow(page, 'Demo Topic Details 1440px')
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'topic-details.png'),
      fullPage: true,
    })

    // 9. All supporting public & demo routes load without overflow
    const supportingRoutes = [
      '/demo/roadmaps',
      '/demo/subjects/dsa',
      '/demo/subjects/dsa/modules/dsa-arrays',
      '/demo/planner',
      '/demo/tasks',
      '/demo/revision',
      '/demo/projects',
      '/demo/notes',
      '/demo/analytics',
      '/demo/settings',
      '/demo/profile',
      '/demo/help',
      '/status',
      '/privacy',
      '/terms',
    ]
    for (const route of supportingRoutes) {
      await page.goto(route)
      await assertNoHorizontalOverflow(page, `${route} 1440px`)
    }

    // 10. Responsive Viewport Checks (360px, 390px, 768px, 1024px, 1920px)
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
      await page.locator('.recharts-bar-rectangle').first().waitFor({ state: 'visible' })
      await assertNoHorizontalOverflow(page, `Landing ${vp.name}`)
      await page.goto('/demo')
      await page.locator('.recharts-bar-rectangle').first().waitFor({ state: 'visible' })
      await assertNoHorizontalOverflow(page, `Demo Dashboard ${vp.name}`)
      await page.goto('/login')
      await assertNoHorizontalOverflow(page, `Login ${vp.name}`)
    }

    // 11. Mobile screenshots (390x844) + Mobile drawer test
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await page.locator('.recharts-bar-rectangle').first().waitFor({ state: 'visible' })
    await assertNoHorizontalOverflow(page, 'Landing mobile 390px')
    await page.screenshot({
      path: resolve(SCREENSHOT_DIR, 'landing-mobile.png'),
      fullPage: true,
    })

    await page.goto('/demo')
    await expect(
      page.getByRole('button', { name: 'Open navigation menu' }),
    ).toBeVisible()
    await page.locator('.recharts-bar-rectangle').first().waitFor({ state: 'visible' })
    await assertNoHorizontalOverflow(page, 'Demo Dashboard mobile 390px')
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

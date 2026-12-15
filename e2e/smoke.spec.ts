import { expect, test } from '@playwright/test'

test.describe('Sankalp Phase 0 browser smoke tests', () => {
  test('renders home foundation and navigates across core routes without console errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text())
      }
    })

    await page.goto('/')

    await expect(page).toHaveTitle(/Sankalp/)
    await expect(
      page.getByRole('heading', { name: /Sankalp — Learn\. Build\. Evolve\./i }),
    ).toBeVisible()

    const primaryNav = page.getByRole('navigation', { name: 'Primary navigation' })

    await primaryNav.getByRole('link', { name: 'Roadmap', exact: true }).click()
    await expect(
      page.getByRole('heading', { name: /Sankalp Master Roadmap/i }),
    ).toBeVisible()

    await primaryNav
      .getByRole('link', { name: 'Environment', exact: true })
      .click()
    await expect(
      page.getByRole('heading', {
        name: /Environment & Integration Status/i,
      }),
    ).toBeVisible()
    await expect(page.getByText('Asia/Kolkata', { exact: true })).toBeVisible()
    await expect(page.getByText('Initialized', { exact: true })).toBeVisible()

    await page.goto('/non-existent-path')
    await expect(
      page.getByRole('heading', { name: /Route not found/i }),
    ).toBeVisible()

    expect(consoleErrors).toEqual([])
  })
})

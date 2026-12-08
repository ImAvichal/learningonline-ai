import { test, expect } from '@playwright/test'
import { isolate, signIn } from './fixtures/isolated'

test('Journey learner can resume, use practice activities and access the printable workbook', async ({ page, baseURL }) => {
  await isolate(page, baseURL, 'journey')
  await signIn(page)
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 })

  // Journey users must see ten modules and no Pro-only enterprise modules.
  await expect(page.getByText('AI Foundations', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('AI Security & Data Protection', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /Open workbook/i })).toBeVisible()

  await page.goto('/dashboard?lesson=m1-l3#course')
  await expect(page.getByTestId('journey-lesson-practice')).toBeVisible()
  await expect(page.getByTestId('journey-practice')).toBeVisible()
  await expect(page.getByRole('link', { name: /Printable Journey Workbook/i })).toBeVisible()

  await page.goto('/journey-guide')
  await expect(page.getByText('Your practical AI workbook')).toBeVisible()
  await expect(page.locator('.exercise')).toHaveCount(10)
  await expect(page.getByRole('button', { name: /Print or save as PDF/i })).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.screenTools')).toBeHidden()
})

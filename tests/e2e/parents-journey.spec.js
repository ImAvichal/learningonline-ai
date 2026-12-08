import { test, expect } from '@playwright/test'
import { isolate, signIn } from './fixtures/isolated'

test('signed-in parent completes all nine lessons and sees the next step', async ({ page, baseURL }) => {
  const { progress } = await isolate(page, baseURL)
  await page.goto('/parents')
  await expect(page).toHaveURL(/\/login\?redirect=/)
  await signIn(page, '/parents')
  await expect(page).toHaveURL(/\/parents$/)
  await expect(page.getByRole('heading', { name: /Parents & Caregivers/i }).first()).toBeVisible()
  for (let i = 1; i <= 9; i++) {
    await expect(page.locator(".prose-lesson").getByText(`Lesson ${i}`, { exact: true })).toBeVisible()
    await page.getByRole('button', { name: i < 9 ? /Mark Complete & Next/ : /Complete Module/ }).click()
    await expect.poll(() => progress.size).toBe(i)
  }
  await expect(page).toHaveURL(/\/course-complete\?track=parents/)
  await expect(page.getByRole('heading', { name: /Congratulations.*Parents & Caregivers/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /Continue Your AI Journey/i })).toHaveAttribute('href', '/pricing')
})

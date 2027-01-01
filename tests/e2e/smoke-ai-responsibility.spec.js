import { test, expect } from '@playwright/test'

test('public responsibility assessment reports completion, score, priority safeguards and copy fallback', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Free AI Responsibility Assessment →', exact: true }).click()
  await expect(page).toHaveURL(/\/ai-responsibility-assessment$/)
  await expect(page.getByRole('heading', { name: 'AI Responsibility Assessment', exact: true })).toBeVisible()
  await page.getByRole('radio', { name: /AI agent/ }).check()
  await expect(page.getByTestId('assessment-question')).toHaveCount(10)
  await expect(page.getByTestId('assessment-progress')).toHaveText('0/10')
  await expect(page.getByRole('button', { name: 'View my assessment' })).toBeDisabled()
  const questions = page.getByTestId('assessment-question')
  for (const question of await questions.all()) {
    await question.getByRole('radio', { name: 'Addressed & checked', exact: true }).check()
  }
  await expect(page.getByTestId('assessment-progress')).toHaveText('10/10')
  await questions.nth(3).getByRole('radio', { name: 'Not sure', exact: true }).check()
  await page.getByRole('button', { name: 'View my assessment' }).click()
  await expect(page.getByTestId('assessment-score')).toHaveText('90/100')
  await expect(page.getByTestId('assessment-notice')).toContainText('Safety by design')
  await expect(page.getByTestId('assessment-notice')).toContainText('before consequential use')
  const prompt = page.getByLabel('Assessment review prompt')
  const value = await prompt.inputValue()
  expect(value).toContain('AI agent')
  expect(value).toContain('Safety by design: Not sure')
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async text => { window.__assessmentClipboard = text }
    } })
  })
  await page.getByRole('button', { name: 'Copy review prompt' }).click()
  await expect(page.getByRole('status')).toHaveText('Copied. Paste into your AI companion.')
  expect(await page.evaluate(() => window.__assessmentClipboard)).toBe(value)
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async () => { throw new Error('Denied') }
    } })
  })
  await page.getByRole('button', { name: 'Copy review prompt' }).click()
  await expect(page.getByRole('status')).toHaveText('Report selected. Use your device’s Copy command.')
  expect(await prompt.evaluate(el => el.selectionStart === 0 && el.selectionEnd === el.value.length)).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true)
  await page.getByRole('button', { name: 'Start a new assessment' }).click()
  await expect(page.getByTestId('assessment-question')).toHaveCount(0)
  await page.getByRole('radio', { name: /AI conversation/ }).check()
  await expect(page.getByTestId('assessment-progress')).toHaveText('0/10')
})

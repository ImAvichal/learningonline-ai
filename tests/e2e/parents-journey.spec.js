// Real authenticated learning and persistence; isolated disposable sandbox identity.
import { test, expect, login } from './sandbox-test'

test('parents learner starts all nine lessons and can return from celebration', async ({ page, sandbox }) => {
  test.setTimeout(90000)
  const account = await sandbox.account()
  await login(page, account)
  await page.setViewportSize({width:360,height:800})
  await page.goto('/parents')
  await expect(page.getByTestId('parent-lesson-title')).toBeVisible()
  for (let i = 0; i < 9; i++) {
    const title = page.getByTestId('parent-lesson-title')
    const current = await title.textContent()
    await page.getByRole('button', { name: i === 8 ? /Complete Module/ : /Mark Complete & Next/ }).click()
    if (i < 8) await expect(title).not.toHaveText(current)
  }
  await expect(page).toHaveURL(/\/course-complete\?track=parents/, { timeout: 15000 })
  await expect(page.getByRole('heading', { name: /Congratulations.*Parents & Caregivers/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /Continue Your AI Journey/i })).toHaveAttribute('href', '/pricing')
  // Optimistic UI is not enough; assert every lesson was written to the actual sandbox.
  await expect.poll(async () => {
    const { data, error } = await sandbox.admin.from('course_progress')
      .select('lesson_id').eq('user_id', account.id).eq('module_id', 'parents').eq('completed', true)
    if (error) throw new Error(error.message)
    return new Set(data.map(row => row.lesson_id)).size
  }).toBe(9)
  await page.goto('/parents')
  await expect(page.getByText('9/9 complete')).toBeVisible()
})

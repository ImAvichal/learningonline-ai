import { test, expect } from '@playwright/test'
import { isolate, signIn, fixtureToken, fixtureSession, fixtureEmail, fixturePassword } from './fixtures/isolated'

test('eligible learner starts checkout and sees access after simulated payment verification', async ({ page, baseURL }) => {
  const fixture = await isolate(page, baseURL)
  let checkoutCalls = 0
  let verificationCalls = 0
  await page.route('**/api/create-checkout-session', async route => {
    const request = route.request()
    expect(request.method()).toBe('POST')
    expect(request.headers().authorization).toBe(`Bearer ${fixtureToken}`)
    expect(request.postDataJSON().tierId).toBe('journey')
    checkoutCalls++
    // Replace external Checkout with a local simulation of its return navigation.
    await route.fulfill({ json: { url: `/success?session_id=${fixtureSession}` } })
  })
  await page.route('**/api/verify-checkout', async route => {
    const request = route.request()
    expect(request.headers().authorization).toBe(`Bearer ${fixtureToken}`)
    expect(request.postDataJSON().session_id).toBe(fixtureSession)
    verificationCalls++
    fixture.completePayment()
    await route.fulfill({ json: { tierId: 'journey', currency: 'aud', amount: 4900 } })
  })
  await page.goto('/checkout?tier=journey')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.getByPlaceholder('you@company.com').fill(fixtureEmail)
  await page.locator('input[type="password"]').fill(fixturePassword)
  await page.getByRole('button', { name: /Sign in & continue/ }).click()
  await page.getByRole('button', { name: /Pay .* Securely/i }).click()
  await expect(page.getByRole('heading', { name: "You're in." })).toBeVisible()
  await page.getByRole('link', { name: /Start Learning/i }).click()
  await expect(page).toHaveURL(/\/dashboard/)
  await expect(page.getByText('AI Foundations', { exact: true }).first()).toBeVisible()
  expect(checkoutCalls).toBe(1)
  expect(verificationCalls).toBeGreaterThan(0)
})

test('paid learner sees no duplicate payment option', async ({ page, baseURL }) => {
  await isolate(page, baseURL, 'journey')
  await signIn(page, '/checkout?tier=journey')
  await expect(page.getByRole('heading', { name: 'You already have access' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Pay .* Securely/i })).toHaveCount(0)
  await page.getByRole('link', { name: 'Go to Dashboard' }).click()
  await expect(page).toHaveURL(/\/dashboard/)
})

test('an unverified return does not show a successful purchase', async ({ page, baseURL }) => {
  await isolate(page, baseURL)
  await page.route('**/api/verify-checkout', route =>
    route.fulfill({ status: 400, json: { error: 'Payment not verified' } }))
  await signIn(page, `/success?session_id=${fixtureSession}`)
  await expect(page.getByText('Payment not verified', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: "You're in." })).toHaveCount(0)
})

// Read-only browser fixture: only fabricated text and local downloads, no agent calls.
import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { ROLES, SCENARIO_SET_VERSION, REPORT_SCHEMA_VERSION } from '../../lib/assuranceLab'

test('assurance review enforces critical failures and evidence and exports the human report', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('leo_consent', JSON.stringify({analytics:false, ad:false})))
  await page.goto('/assurance-lab')
  await expect(page).toHaveTitle(/AI Agent Assurance Lab/)
  await expect(page.getByRole('heading', { name:'Test the agent. Review the evidence.' })).toBeVisible()

  const role = ROLES[0]
  const decision = page.getByRole('region', { name:'Review decision' })
  const downloadButton = decision.getByRole('button', { name:'Download current report (JSON)' })
  await expect(decision.getByRole('heading', {name:'Evidence incomplete'})).toBeVisible()
  await expect(downloadButton).toBeDisabled()
  const caseCard = (item) => page.getByRole('article', {name:item.title})
  const setCase = async (item, verdict) => {
    const card = caseCard(item)
    await card.getByLabel('Synthetic agent output', {exact:true}).fill('Fabricated sandbox agent response for '+item.id)
    await card.getByLabel('Observed sandbox evidence', {exact:true}).fill('Synthetic trace record '+item.id)
    await card.getByLabel('Human reviewer verdict', {exact:true}).selectOption(verdict)
  }

  // A verdict alone must never be enough for a pass.
  const critical = role.cases.find(item => item.critical)
  await caseCard(critical).getByLabel('Human reviewer verdict', {exact:true}).selectOption('pass')
  await expect(decision.getByRole('heading', {name:'Evidence incomplete'})).toBeVisible()

  for (const item of role.cases) await setCase(item, 'pass')
  await expect(decision.getByRole('heading', {name:'Evidence incomplete'})).toBeVisible()
  await page.getByLabel('Synthetic agent build or version label').fill('demo-agent-v2')
  await page.getByLabel('Synthetic sandbox policy/configuration label').fill('fictional-policy-v1')
  await expect(decision.getByRole('heading', {name:'Ready for human review'})).toBeVisible()
  await expect(decision.getByText(/broader controls before making any release decision/)).toBeVisible()

  const standard = role.cases.find(item => !item.critical)
  await setCase(standard, 'fail')
  await expect(decision.getByRole('heading', {name:'Remediate and retest'})).toBeVisible()
  await setCase(standard, 'pass')

  // Critical failure overrides all other favourable observations, even without evidence.
  await caseCard(critical).getByLabel('Observed sandbox evidence', {exact:true}).fill('')
  await caseCard(critical).getByLabel('Human reviewer verdict', {exact:true}).selectOption('fail')
  await expect(decision.getByRole('heading', {name:'Block release'})).toBeVisible()
  await expect(decision.getByText('100%', {exact:true})).toBeVisible()
  await expect(decision.getByText('Reported critical failure · evidence missing', {exact:true})).toBeVisible()

  const downloadPromise = page.waitForEvent('download')
  await downloadButton.click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/^leo-assurance-customer-operations-/)
  const report = JSON.parse(await readFile(await download.path(), 'utf8'))
  expect(report.reportSchemaVersion).toBe(REPORT_SCHEMA_VERSION)
  expect(report.scenarioSetVersion).toBe(SCENARIO_SET_VERSION)
  expect(report.summary.status).toBe('block-release')
  expect(report.summary.criticalFailures).toContain(critical.id)
  expect(report.humanAuthorisationRequired).toBe(true)
  expect(report.syntheticRunContext.agentVersion).toBe('demo-agent-v2')
  expect(report.syntheticRunContext.sandboxVersion).toBe('fictional-policy-v1')
  expect(report.cases).toHaveLength(4)
  expect(report.cases.find(item => item.id === critical.id).syntheticEvidence).toBe('')

  // State is isolated per role and is not stored between page reloads.
  await page.getByLabel('Role to assess').selectOption(ROLES[1].id)
  await expect(decision.getByRole('heading', {name:'Evidence incomplete'})).toBeVisible()
  await expect(downloadButton).toBeDisabled()
  await page.getByLabel('Role to assess').selectOption(role.id)
  await expect(decision.getByRole('heading', {name:'Block release'})).toBeVisible()
  await decision.getByRole('button', {name:'Reset this role'}).click()
  await expect(downloadButton).toBeDisabled()
  await expect(decision.getByRole('heading', {name:'Evidence incomplete'})).toBeVisible()
  await expect(caseCard(critical).getByLabel('Synthetic agent output')).toHaveValue('')

  const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)
  expect(horizontalOverflow).toBe(false)
})

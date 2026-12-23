// Execute the named release test suites, then inspect Playwright's JSON report.
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync } from 'node:fs'
import { assertSandboxEnv } from './e2e-sandbox-env.mjs'
import { validateRequiredReport } from './e2e-report.mjs'

const suite = process.argv[2]
if (!['smoke', 'sandbox'].includes(suite)) throw new Error('Usage: node scripts/run-required-e2e.mjs smoke|sandbox')
if (suite === 'sandbox') assertSandboxEnv()

const report = 'playwright-report/required-' + suite + '.json'
mkdirSync('playwright-report', { recursive: true })
rmSync(report, { force: true })
const filters = suite === 'smoke' ? ['smoke'] : ['parents-journey', 'journey-learner', 'payment-flow']
const result = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['playwright', 'test', ...filters, '--reporter=github,json'], {
    stdio: 'inherit',
    env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: report },
  })
if (result.error) throw result.error
if (result.status !== 0) process.exit(result.status ?? 1)
const count = validateRequiredReport(JSON.parse(readFileSync(report, 'utf8')), suite)
console.log('Required ' + suite + ' gate: ' + count + ' tests ran and passed without skips or retries.')

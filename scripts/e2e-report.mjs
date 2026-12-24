export function validateRequiredReport(data, suite) {
  if (!['smoke','auth','payment'].includes(suite)) throw new Error('RELEASE BLOCKED: unknown suite')
  const tests = []
  function visit(s) {
    for (const spec of s.specs || []) {
      for (const t of spec.tests || []) tests.push({ file: spec.file || s.file, ...t })
    }
    for (const child of s.suites || []) visit(child)
  }
  for (const s of data.suites || []) visit(s)
  if (!tests.length) throw new Error('RELEASE BLOCKED: no required tests were recorded')
  const requiredProjects = ['chromium', 'mobile-chrome']
  for (const project of requiredProjects) {
    for (const filter of ({ smoke: ['smoke'], auth: ['parents-journey', 'journey-learner'], payment: ['payment-flow'] }[suite] || [])) {
      const minimum = { smoke: 25, 'parents-journey': 1, 'journey-learner': 5, 'payment-flow': 2 }[filter]
      if (tests.filter(t => t.projectName === project && t.file?.includes(filter)).length < minimum) {
        throw new Error('RELEASE BLOCKED: missing required suite ' + filter + ' on ' + project)
      }
    }
  }
  const bad = tests.filter(t => t.status !== 'expected' || t.expectedStatus !== 'passed' ||
    t.results?.length !== 1 || t.results[0].status !== 'passed')
  if (bad.length || data.stats?.skipped || data.stats?.flaky || data.stats?.unexpected) {
    throw new Error('RELEASE BLOCKED: ' + bad.length + ' required test outcomes were skipped, retried, flaky or failed')
  }
  return tests.length
  
}

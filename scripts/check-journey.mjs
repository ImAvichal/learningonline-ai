// Source-level contract checks for the paid Starting the Journey curriculum.
// No network, customer accounts, Stripe calls or Supabase mutation required.
import { readFileSync } from 'node:fs'

async function loadSelfContainedModule(path) {
  const code = readFileSync(path, 'utf8')
  return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))
}

const { MODULES, getLessonsForTier } = await loadSelfContainedModule('data/modules.js')
const { JOURNEY_PRACTICE, JOURNEY_MODULE_IDS, JOURNEY_LESSON_PROMPTS } = await loadSelfContainedModule('data/journey-practice.js')
const expectedModuleNumbers = [1,2,3,4,5,6,7,8,9,12,17,19]
const expectedModuleIds = expectedModuleNumbers.map(n => `module-${n}`)
const journey = getLessonsForTier('journey')
const pro = getLessonsForTier('pro')
const parents = getLessonsForTier('parents')
const workbookSource = readFileSync('pages/journey-guide.js', 'utf8')
const checks = [
  ['Mobile course and dashboard expose learner navigation', readFileSync('pages/dashboard/course.js','utf8').includes('MobileLearnerNav onTab={onTab}') && readFileSync('pages/dashboard/index.js','utf8').includes('MobileLearnerNav onTab={switchTab}') && readFileSync('components/ui.js','utf8').includes('aria-label="Learner navigation"')],
  ['Workbook is a dashboard resource, not repeated inside lessons', !readFileSync('pages/dashboard/course.js','utf8').includes('href="/journey-guide"') && readFileSync('pages/dashboard/index.js','utf8').includes('href="/journey-guide"')],
  ['Twenty modules with stable unique identifiers', MODULES.length===20 && new Set(MODULES.map(m=>m.id)).size===20 && new Set(pro.map(l=>l.id)).size===pro.length],
  ['New module access is scoped by lesson', journey.filter(l=>l.moduleNumber===17||l.moduleNumber===19).length===4 && !journey.some(l=>[18,20].includes(l.moduleNumber)) && pro.filter(l=>l.moduleNumber>=17).length===12],
  ['Journey workbook retains full-curriculum module numbering', workbookSource.includes("String(module?.number || idx+1).padStart") && !workbookSource.includes('JOURNEY MODULE')],
  ['Journey workbook footnote names the two Pro-only modules', workbookSource.includes('10 — Responsible AI') && workbookSource.includes('11 — Sustainability &amp; AI') && workbookSource.includes('part of <strong>The Pro</strong>')],

  ['Exactly twelve Journey modules are defined', expectedModuleIds.length === 12 && expectedModuleIds.every(id => JOURNEY_MODULE_IDS.includes(id)) && JOURNEY_MODULE_IDS.length === 12],
  ['All twelve Journey modules exist in source', expectedModuleIds.every(id => MODULES.some(m => m.id === id))],
  ['Exactly seventeen current Journey lessons are accessible', journey.length === 17],
  ['Journey never unlocks an enterprise lesson', journey.every(l => l.tier === 'individual' || l.tier === 'smb')],
  ['Pro contains all Journey lessons', journey.every(l => pro.some(p => p.id === l.id))],
  ['Pro offers more than Journey', pro.length > journey.length],
  ['Free Parents does not unlock paid module lessons', parents.length === 0],
  ['All twelve practice activities are genuinely usable', expectedModuleIds.every(id => {
    const a = JOURNEY_PRACTICE[id]
    return a && a.title && a.objective && a.time && a.evidence && a.reflection && a.steps?.length === 4
      && a.steps.every(step => step.length > 30)
  })],
  ['Every Journey module has a practical activity', expectedModuleIds.every(id => journey.some(l => l.moduleId === id) && JOURNEY_PRACTICE[id])],
  ['Every Journey lesson has one specific practice prompt', journey.every(l => typeof JOURNEY_LESSON_PROMPTS[l.id] === 'string' && JOURNEY_LESSON_PROMPTS[l.id].length > 45)
    && Object.keys(JOURNEY_LESSON_PROMPTS).length === journey.length],
]
let failed = false
for (const [label, passed] of checks) {
  console.log(`${passed ? '✓' : '✗'} ${label}`)
  if (!passed) failed = true
}
if (failed) process.exitCode = 1

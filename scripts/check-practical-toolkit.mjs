import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { NATIVE_RESOURCES, nativeResourceFor } from '../data/practical-native-resources.mjs'
import { STARTER_PROMPTS, STARTER_RESOURCES, PRACTICAL_LABS, PRACTICAL_CATEGORIES, findStarterPrompts, buildPracticalPrompt, labsForModule } from '../data/practical-toolkit.mjs'
import { GUIDE_REVIEWED, PROVIDERS, TASK_CHECKS } from '../data/practical-model-guide.mjs'
assert.equal(PRACTICAL_CATEGORIES.length,6)
assert.equal(STARTER_PROMPTS.length,19)
assert.equal(new Set(STARTER_PROMPTS.map(r=>r.id)).size,19)
for(const r of STARTER_PROMPTS){assert.ok(r.id&&r.title&&r.input&&r.prompt&&r.check);assert.ok(r.prompt.includes('Review:'))}
assert.equal(findStarterPrompts('PowerPoint','').length,3)
assert.equal(findStarterPrompts('','never-match-a9b9cf').length,0)
assert.ok(findStarterPrompts('Excel & data','formula').some(r=>r.id==='XL-02'))
assert.ok(buildPracticalPrompt('XL-02',' synthetic test ').endsWith('\n\nMy supplied context:\nsynthetic test'))
assert.equal(buildPracticalPrompt('not-allowed','private context'),'')
assert.equal(buildPracticalPrompt('XL-02','').includes('[Replace with approved details.]'),true)
assert.equal(PRACTICAL_LABS.length,12)
assert.equal(STARTER_RESOURCES.length,12)
assert.equal(new Set(STARTER_RESOURCES.map(r=>r.id)).size,12)
for(const r of STARTER_RESOURCES){
 assert.ok(r.access==='public-starter'&&r.format==='MD')
 assert.match(r.file,/^\/practical-toolkit\/[a-z0-9-]+\.md$/)
 const file=path.join('public',r.file)
 const text=fs.readFileSync(file,'utf8')
 assert.ok(text.includes(r.title)&&text.includes('Expected result / review')&&text.includes(r.promptId))
 assert.ok(STARTER_PROMPTS.some(p=>p.id===r.promptId))
}
const moduleSource=fs.readFileSync('data/modules.js','utf8')
for(const l of PRACTICAL_LABS){
 assert.ok(l.steps.length>=3&&l.fixture&&l.expected&&l.objective)
 assert.ok(STARTER_RESOURCES.some(r=>r.id===l.id))
 assert.ok(l.modules.length>0)
 for(const n of l.modules){assert.ok(Number.isInteger(n)&&n>=1&&n<=20);assert.ok(moduleSource.includes('module-'+n));assert.ok(labsForModule(n).some(x=>x.id===l.id))}
}
assert.equal(labsForModule(99).length,0)
assert.equal(PROVIDERS.length,4)
assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(GUIDE_REVIEWED))
assert.ok(PROVIDERS.every(r=>r.source.startsWith('https://')&&r.try&&r.date))
assert.equal(TASK_CHECKS.length,5)
// Approved 29 Dec course UI release: re-pin only the authorised layout change.
// 29 Dec commercial offer revision: pin authorised signup presentation; other entitlement, authentication and curriculum locks remain.
// Regional Professionals checkout: pin reviewed dashboard and purchase handling,
// including both new shared fulfilment helpers. Keep the lesson and access locks.
// Regional correction: reviewed telemetry-only changes in the two Stripe entry points;
// the shared settlement/entitlement implementation remains byte-identical.
const unchanged={
  "lib/checkout-entitlements.mjs": "8df6c8e3113cf41613b67b9253907d0d792f481c",
  "lib/entitlement-tiers.mjs": "57959661e5890861a2abff76f734cd2d33bc798a",
  "pages/dashboard/index.js": "69fa95d04732740b9d6427a04278d87a1393898d",
  "pages/dashboard/course.js": "5a8668469b3f6b6437b45861a23c98298245a0de",
  "pages/parents.js": "dc6d2377c9b3830622c54257ffe753ac6fa446c6",
  "data/modules.js": "30c6a4104215718df48e408ef704adfe194f7f40",
  "pages/dashboard/templates.js": "8562ea514604f4a56c2bb06be6f13981d0d8118f",
  "data/templates.js": "baae76ec2fe8918c31b89f1cd041643c5dca1b4e",
  "lib/auth.js": "240da2116610bb88346b26c49d32a56f0a52607c",
  "pages/api/stripe-webhook.js": "d3216be364b0733dcbceea5d7cbc06dc5014fd84",
  "pages/api/verify-checkout.js": "fd6fabc561aa3fe4cc505479b55a9bb69f5db571",
  "pages/signup.js": "358dee548ba4686d581f5fefe634a81d0875feba",
  "pages/login.js": "56950e014be270f3008914c35c1d16a934f19e4a",
  "pages/auth/callback.js": "ff5a7a8dfc8b7dc099f2602c73b76d5ebfeae246",
  "data/ai-landscape.js": "fd5f4b7c8be277bde976cf3b4314e73013b43553"
}
function gitBlobHash(bytes){return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')}
for(const [file,sha] of Object.entries(unchanged)) assert.equal(gitBlobHash(fs.readFileSync(file)),sha,'Protected baseline changed: '+file)

// Independently lock the previous access, completion and curriculum blocks.
function protectedBlock(file,start,end){const s=fs.readFileSync(file,'utf8');const a=s.indexOf(start),b=s.indexOf(end,a);assert.ok(a>=0&&b>a,'Missing protected block: '+file);return createHash('sha256').update(s.slice(a,b)).digest('hex')}
assert.equal(protectedBlock("pages/dashboard/course.js","function ModuleQuiz(","// ── Lesson Content Renderer"),"bb5c0e862f5273eb7da2d161ff4744df0c32daec65f3ad14e140f345717fde14","Module quiz changed")
assert.equal(protectedBlock("pages/dashboard/course.js","  const LESSON_TIER_RANK","  // ── Determine initial lesson"),"f1025b2ed125051cdb1498038bc10fb0edcdeec74625c0ae794467a805e226e2","Tier filtering changed")
assert.equal(protectedBlock("pages/dashboard/course.js","  const handleComplete = async () => {","  const totalPct = getTotalProgress()"),"9bde36b3919f897587f0f6799d875ac361f0a0a1c0d969c74d1c3f37c335f28f","Completion and progression changed")
assert.equal(protectedBlock("pages/dashboard/course.js","  if (loading || !user) return null","  return (\n    <div className=\"flex min-h-screen"),"0fa2512f599cc33a9884cede6d4e34077b40a49dba71201e8398df3434f846ee","Course access gates changed")
assert.equal(protectedBlock("pages/parents.js","const LESSONS = [","const DOWNLOADABLE ="),"814c47dcbc7ad6437441727b1df1ad9ba8fd93d3540d2fd6db6a3303c3c54380","Authored parent lesson content changed")
assert.equal(protectedBlock("pages/parents.js","  const markDone = async () => {","\n  return (\n    <>"),"21e48a37b3fb89191ce105848e2089452bce32bec8ca1c86c4e70d5f856529b0","Parent completion changed")
assert.equal(protectedBlock("pages/parents.js","  // Gate: requires login.","  const lesson = LESSONS[activeLesson]"),"f69c24529f499d680f3777723c53b0d6e0d7904e46348dbd8f553f94e075ccc7","Parent access gates changed")
const navigation=fs.readFileSync('components/ui.js','utf8')
assert.equal(gitBlobHash(Buffer.from(navigation.replace("          <NavLink href=\"/practical-toolkit\">Practical tools</NavLink>\n",'').replace("          <MobileLink href=\"/practical-toolkit\" onClick={() => setOpen(false)}>Practical tools</MobileLink>\n",''))),"38c94210fd53e3d71f80712ae4be1f10a4e8fd15",'Shared UI changes outside public navigation')
const publicPage=fs.readFileSync('pages/practical-toolkit.js','utf8')
assert.ok(!publicPage.includes('practical-prompt-catalogue.json'))
assert.ok(!fs.existsSync('public/practical-prompt-catalogue.json'))
assert.ok(!fs.existsSync('data/practical-prompt-catalogue.json'))
console.log('PASS: 19 public starters, 12 downloadable worksheets, 12 guided labs, 4 provider examples; reviewed checkout and course files match pinned versions')


assert.equal(NATIVE_RESOURCES.length,12)
assert.equal(new Set(NATIVE_RESOURCES.map(r=>r.id)).size,12)
assert.deepEqual(NATIVE_RESOURCES.map(r=>r.id).sort(),STARTER_RESOURCES.map(r=>r.id).sort())
assert.equal(NATIVE_RESOURCES.filter(r=>r.format==='XLSX').length,5)
assert.equal(NATIVE_RESOURCES.filter(r=>r.format==='PPTX').length,2)
assert.equal(NATIVE_RESOURCES.filter(r=>r.format==='DOCX').length,5)
for(const r of NATIVE_RESOURCES){
 assert.equal(r.access,'public-starter')
 assert.match(r.file,/^\/practical-toolkit\/native\/[a-z0-9-]+\.(xlsx|pptx|docx)$/)
 assert.equal(r.file,'/practical-toolkit/native/'+r.filename)
 assert.equal(nativeResourceFor(r.id),r)
 const b=fs.readFileSync(path.join('public',r.file))
 assert.equal(b.length,r.bytes)
 assert.equal(b.subarray(0,4).toString('hex'),'504b0304')
 assert.equal(createHash('sha256').update(b).digest('hex'),r.sha256)
}
assert.deepEqual(fs.readdirSync('public/practical-toolkit/native').sort(),NATIVE_RESOURCES.map(r=>r.filename).sort())
assert.equal(nativeResourceFor('unverified-private'),null)
console.log('PASS: 12 native Office companions with exact byte lengths and SHA-256, deliberately public starter mapping only')

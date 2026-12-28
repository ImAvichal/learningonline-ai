import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { NATIVE_RESOURCES, nativeResourceFor } from '../data/practical-native-resources.mjs'
import { STARTER_PROMPTS, STARTER_RESOURCES, PRACTICAL_LABS, PRACTICAL_CATEGORIES, findStarterPrompts, buildPracticalPrompt, labsForModule } from '../data/practical-toolkit.mjs'
import { GUIDE_REVIEWED, PROVIDERS, TASK_CHECKS } from '../data/practical-model-guide.mjs'
const full=JSON.parse(fs.readFileSync('data/practical-prompt-catalogue.json','utf8')).recipes
assert.equal(full.length,60)
assert.equal(new Set(full.map(r=>r.id)).size,60)
assert.equal(PRACTICAL_CATEGORIES.length,6)
assert.equal(STARTER_PROMPTS.length,19)
assert.equal(new Set(STARTER_PROMPTS.map(r=>r.id)).size,19)
for(const r of full){assert.ok(r.id&&r.title&&r.input&&r.prompt&&r.check);assert.ok(r.prompt.includes('Review:'))}
for(const r of STARTER_PROMPTS){assert.deepEqual(r,full.find(x=>x.id===r.id))}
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
const tpl=await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync('data/templates.js','utf8')).toString('base64'))
const assertCount=(tier,count)=>assert.equal(tpl.getResourcesForTier(tier).length,count,String(tier))
assert.equal(tpl.RESOURCES.length,44)
assert.equal(new Set(tpl.RESOURCES.map(r=>r.id)).size,44)
for(const tier of [undefined,null,'','parents','unknown','constructor','__proto__'])assertCount(tier,0)
for(const tier of ['journey','individual','smb'])assertCount(tier,30)
for(const tier of ['pro','enterprise'])assertCount(tier,44)
assert.ok(tpl.getResourcesForTier('journey').every(r=>r.tier==='journey'))
const publicPage=fs.readFileSync('pages/practical-toolkit.js','utf8')
assert.ok(!publicPage.includes('practical-prompt-catalogue.json'))
assert.ok(!fs.existsSync('public/practical-prompt-catalogue.json'))
assert.ok(fs.readFileSync('pages/dashboard/templates.js','utf8').includes('download not yet verified'))
console.log('PASS: 60 recipes, 19 public starters, 12 downloadable worksheets, 12 linked labs, 4 provider examples, fail-closed legacy-tier mapping, source-only full catalogue')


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

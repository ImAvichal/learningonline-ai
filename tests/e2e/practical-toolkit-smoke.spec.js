import { test, expect } from '@playwright/test'
import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { NATIVE_RESOURCES } from '../../data/practical-native-resources.mjs'

test('Practical Toolkit: free prompt search, copy fallback and actual file downloads', async ({page,request})=>{
 await page.goto('/practical-toolkit')
 await expect(page.getByRole('heading',{name:'Get things done with AI'})).toBeVisible()
 await expect(page.getByText('19 of 19 starter prompts')).toBeVisible()
 await page.getByLabel('Category',{exact:true}).selectOption('PowerPoint')
 await expect(page.getByText('3 of 19 starter prompts')).toBeVisible()
 await page.getByRole('button',{name:/Build an executive presentation/}).click()
 await page.getByLabel('Your context (optional)').fill('Fictional test: 8 of 10 cases passed.')
 await expect(page.getByLabel('Your prompt',{exact:true})).toHaveValue(/Fictional test: 8 of 10 cases passed/)
 const download=page.waitForEvent('download')
 await page.getByRole('button',{name:'Download prompt (TXT)'}).click()
 const promptFile=await download
 expect(promptFile.suggestedFilename()).toBe('LeO-AI-PP-01.txt')
 expect(await fs.readFile(await promptFile.path(),'utf8')).toContain('Fictional test: 8 of 10 cases passed.')
 await page.getByRole('button',{name:'Copy prompt',exact:true}).click()
 await expect(page.getByText(/Prompt copied\.|Prompt selected\./)).toBeVisible()
 await page.getByRole('button',{name:'Clear context'}).click()
 await expect(page.getByLabel('Your context (optional)')).toHaveValue('')
 await page.getByLabel('Search tasks').fill('never-match-dbfad')
 await expect(page.getByText('No matching tasks. Try another category or search.')).toBeVisible()
 const worksheet=page.getByRole('article').filter({has:page.getByRole('heading',{name:'Fix an Excel formula',exact:true})})
 const worksheetDownload=page.waitForEvent('download')
 await worksheet.getByRole('link',{name:'Download worksheet (MD)'}).click()
 const file=await worksheetDownload
 expect(file.suggestedFilename()).toBe('formula-lab.md')
 const body=await fs.readFile(await file.path(),'utf8')
 expect(body).toContain('Verified NSW Paid total 250')
 const privateResponse=await request.get('/data/practical-prompt-catalogue.json')
 expect(privateResponse.status()).toBe(404)
 const sitemap=await request.get('/sitemap.xml')
 expect(await sitemap.text()).toContain('https://www.learningonline.ai/practical-toolkit')
 expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe('https://www.learningonline.ai/practical-toolkit')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy()
})

test('Toolkit linked from existing Prompt Lab; dated model guide is available',async({page})=>{
 await page.goto('/prompt-lab')
 await page.getByRole('link',{name:'Open practical prompts and downloads'}).click()
 await expect(page).toHaveURL(/\/practical-toolkit/)
 await page.getByRole('link',{name:'Current model and tool guide',exact:true}).first().click()
 await expect(page.getByRole('heading',{name:'Choose the capability that fits your task'})).toBeVisible()
 await expect(page.getByText('GPT-6.2 Sol and GPT-6.2 Astra')).toBeVisible()
 await expect(page.getByText('Claude Sonnet 5.6 and Opus 5.6')).toBeVisible()
 await expect(page.getByRole('link',{name:'Official provider source'})).toHaveCount(4)
 expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe('https://www.learningonline.ai/ai-model-guide')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy()
})



test('Native Office companions download exact verified content for each of the 12 public starter topics',async({page,request})=>{
 await page.goto('/practical-toolkit')
 for(const r of NATIVE_RESOURCES){
  const link=page.locator('article a[href="'+r.file+'"]')
  await expect(link).toHaveText('Download '+r.format)
  const response=await request.get(r.file)
  expect(response.status()).toBe(200)
  const bytes=await response.body()
  expect(bytes.length).toBe(r.bytes)
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(r.sha256)
  expect(response.headers()['content-type']).toContain(r.mime)
 }
 const formula=page.locator('article a[href="/practical-toolkit/native/formula-lab.xlsx"]')
 const promise=page.waitForEvent('download')
 await formula.click()
 const d=await promise
 expect(d.suggestedFilename()).toBe('formula-lab.xlsx')
 expect((await fs.readFile(await d.path())).subarray(0,4).toString('hex')).toBe('504b0304')
 expect((await request.get('/practical-toolkit/native/unverified-private.xlsx')).status()).toBe(404)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy()
})

// Visibility alone does not establish readable text. Test the rendered colour
// pair, including inherited backgrounds, for both light and dark themes.
async function expectReadable(locator) {
 await expect(locator).toBeVisible()
 const contrast=await locator.evaluate(el=>{
  const channels=v=>v.match(/[\d.]+/g).map(Number)
  const fg=channels(getComputedStyle(el).color)
  let current=el,bg
  while(current){
   const candidate=channels(getComputedStyle(current).backgroundColor)
   if(candidate.length===3||candidate[3]===1){bg=candidate;break}
   if(candidate[3]>0)throw new Error('Contrast sample needs an opaque background')
   current=current.parentElement
  }
  if(!bg||(fg.length===4&&fg[3]!==1))throw new Error('Contrast colours unavailable')
  const lum=rgb=>rgb.slice(0,3).map(c=>{const n=c/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0)
  const l=[lum(fg),lum(bg)].sort((a,b)=>b-a)
  return (l[0]+.05)/(l[1]+.05)
 })
 expect(contrast).toBeGreaterThanOrEqual(4.5)
}

for(const theme of ['light','dark']){
 test('Resource text has 4.5:1 contrast in '+theme+' theme',async({page})=>{
  await page.goto('/practical-toolkit')
  await page.locator('html').evaluate((el,t)=>{el.dataset.theme=t},theme)
  const hero=page.locator('.leo-resource-hero')
  await expectReadable(hero.locator('h1'))
  for(const p of await hero.locator('p').all())await expectReadable(p)
  for(const link of await hero.getByRole('link').all())await expectReadable(link)
  await expectReadable(page.getByRole('button',{name:'Copy prompt',exact:true}))
  await expectReadable(page.getByRole('link',{name:'Download XLSX',exact:true}).first())
  await expectReadable(page.getByRole('button',{name:'Download prompt (TXT)'}))
  // Hover and keyboard-focus states must remain legible as well.
  await hero.getByRole('link',{name:'Build a prompt'}).hover()
  await expectReadable(hero.getByRole('link',{name:'Build a prompt'}))
  await hero.getByRole('link',{name:'Download Office templates'}).focus()
  await expectReadable(hero.getByRole('link',{name:'Download Office templates'}))
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
  await page.goto('/ai-model-guide')
  await page.locator('html').evaluate((el,t)=>{el.dataset.theme=t},theme)
  await expectReadable(page.locator('.leo-resource-hero h1'))
  await expectReadable(page.getByRole('link',{name:'Try a practical exercise'}))
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
 })
}

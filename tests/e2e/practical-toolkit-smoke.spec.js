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

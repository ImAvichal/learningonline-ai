import {test,expect} from '@playwright/test'
import fs from 'node:fs/promises'
import {MODULE_RESOURCES,buildModulePack,MODULE_PACK_FILENAME} from '../../data/module-resources.mjs'

async function openMap(page){
 const desk=page.getByTestId('desktop-module-map')
 if(await desk.isVisible())return desk
 const map=page.getByTestId('mobile-module-map')
 if(!await map.evaluate(el=>el.open))await map.locator('summary').click()
 return map
}
test('Module preview: navigable lesson map, recap, knowledge check and explicit progress',async({page})=>{
 await page.goto('/module-preview')
 await expect(page.getByRole('heading',{name:'Everyday AI at work'})).toBeVisible()
 const map=await openMap(page)
 await expect(map.getByRole('button',{name:/Start with the right task/})).toHaveAttribute('aria-current','step')
 await expect(map.getByRole('button')).toHaveCount(4)
 await map.getByRole('button',{name:/Build a precise prompt/}).click()
 await expect(page.locator('#lesson-title')).toHaveText('Build a precise prompt')
 if(await page.getByTestId('mobile-module-map').isVisible())await expect(page.getByTestId('mobile-module-map')).not.toHaveAttribute('open','')
 await expect(page.getByLabel('Example prompt')).toHaveValue(/Mark anything unconfirmed/)
 await page.getByRole('button',{name:'Copy',exact:true}).click()
 await expect(page.getByText(/Prompt copied\.|Prompt selected\./)).toBeVisible()
 const outline=page.getByTestId('mobile-reading-outline')
 if(await outline.isVisible())await outline.locator('summary').click()
 await page.locator('a[href="#lesson-recap"]:visible').first().click()
 await expect(page).toHaveURL(/#lesson-recap$/)
 await expect(page.getByRole('heading',{name:'What you’ve covered',exact:true})).toBeVisible()
 const recap=page.getByRole('region',{name:'What you’ve covered so far'})
 await expect(recap).toContainText('No lessons marked complete yet')
 await page.getByRole('button',{name:'Make the answer sound confident'}).click()
 await expect(page.getByText(/Not quite\./)).toBeVisible()
 await page.getByRole('button',{name:'Mark unconfirmed dates as “to clarify”'}).click()
 await expect(page.getByText(/^Correct\./)).toBeVisible()
 await page.getByRole('button',{name:'Mark lesson complete'}).click()
 await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow','25')
 await expect(recap).toContainText('Build a precise prompt')
 await page.getByRole('button',{name:'Next lesson'}).click()
 await expect(page.locator('#lesson-title')).toHaveText('Check the answer before using it')
 await expect(recap).toContainText('Build a precise prompt')
 await expect(recap).not.toContainText('Check the answer before using it')
 await page.getByRole('button',{name:'Mark lesson complete'}).click()
 await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow','50')
 await page.getByRole('button',{name:'Reset preview'}).click()
 await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow','0')
 await expect(page.locator('#lesson-title')).toHaveText('Start with the right task')
 await expect(recap).toContainText('No lessons marked complete yet')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy()
})

test('Module preview: individual resources and complete ZIP are downloadable',async({page,request})=>{
 await page.goto('/module-preview')
 const map=await openMap(page)
 await map.getByRole('link',{name:'Module resources',exact:true}).click()
 const hub=page.getByRole('region',{name:'Module resources'})
 await expect(hub).toBeVisible()
 for(const item of MODULE_RESOURCES){
  const path='/module-preview?download='+item.id
  const response=await request.get(path)
  expect(response.status()).toBe(200)
  expect(response.headers()['content-disposition']).toContain(item.filename)
  expect(await response.text()).toBe(item.content)
  await expect(hub.locator('a[href="'+path+'"]')).toBeVisible()
 }
 const promise=page.waitForEvent('download')
 await hub.getByRole('link',{name:/Download module pack/}).click()
 const download=await promise
 expect(download.suggestedFilename()).toBe(MODULE_PACK_FILENAME)
 expect(await fs.readFile(await download.path())).toEqual(Buffer.from(buildModulePack()))
 const individualPromise=page.waitForEvent('download')
 await hub.getByRole('link',{name:/Excel sample data/}).click()
 const individual=await individualPromise
 expect(individual.suggestedFilename()).toBe('excel-practice-data.csv')
 expect(await fs.readFile(await individual.path(),'utf8')).toBe(MODULE_RESOURCES[3].content)
 expect((await request.get('/module-preview?download=unapproved-private-file')).status()).toBe(404)
 expect((await request.get('/practical-toolkit/native/formula-lab.xlsx')).status()).toBe(200)
})

test('Module preview: key text remains readable across both theme settings',async({page})=>{
 await page.goto('/module-preview')
 for(const theme of ['light','dark']){
  await page.locator('html').evaluate((html,value)=>html.setAttribute('data-theme',value),theme)
  for(const selector of ['h1','#lesson-title','a[href="/module-preview?download=module-pack"]','button:has-text("Mark lesson complete")']){
   const ratio=await page.locator(selector).first().evaluate(el=>{
    const rgb=v=>v.match(/[\d.]+/g).map(Number)
    const fg=rgb(getComputedStyle(el).color)
    let node=el,bg
    while(node){const color=rgb(getComputedStyle(node).backgroundColor);if(color.length===3||color[3]===1){bg=color;break}node=node.parentElement}
    if(!bg)throw Error('No opaque background')
    const lum=arr=>arr.slice(0,3).reduce((sum,c,i)=>{let n=c/255;return sum+(n<=.04045?n/12.92:((n+.055)/1.055)**2.4)*[.2126,.7152,.0722][i]},0)
    return (Math.max(lum(fg),lum(bg))+.05)/(Math.min(lum(fg),lum(bg))+.05)
   })
   expect(ratio).toBeGreaterThanOrEqual(4.5)
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy()
 }
})

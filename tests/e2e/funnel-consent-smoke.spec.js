import { test, expect } from '@playwright/test'

// No tracking calls are sent to Google by this synthetic browser fixture.
async function prepare(page, analytics, path='/ai-readiness') {
  await page.addInitScript(({analytics}) => {
    localStorage.setItem('leo_consent', JSON.stringify({analytics, ad:false}))
  }, {analytics})
  await page.route(/googletagmanager\.com|google-analytics\.com|doubleclick\.net|googleadservices\.com|googlesyndication\.com/, route => route.abort())
  await page.goto(path)
}
async function answer(page) {
  await page.getByRole('button',{name:'Start assessment →'}).click()
  for (let i=0; i<5; i++) {
    await page.locator('main section button[aria-pressed]').first().click()
    await page.getByRole('button',{name:i===4?'Reveal my score':'Next →',exact:true}).click()
  }
}
async function events(page) {
  return page.evaluate(()=> (window.dataLayer || []).map(x=>Array.from(x)).filter(x=>x[0]==='event'&&x[1]==='leo_funnel_step').map(x=>x[2]))
}
test('readiness funnel records only consented, predefined milestones without answers', async ({page}) => {
  await prepare(page,true)
  await answer(page)
  const rows=await events(page)
  expect(rows.map(r=>r.funnel_step)).toEqual(['assessment_started','assessment_completed'])
  expect(rows.every(r=>r.funnel_source==='ai_readiness')).toBeTruthy()
  expect(rows.every(r=>Object.keys(r).sort().join(',')==='funnel_source,funnel_step,page_location,page_referrer,send_to')).toBeTruthy()
  expect(rows.every(r=>!r.page_location.includes('?'))).toBeTruthy()
})
test('readiness funnel does not emit when analytics consent refused', async ({page}) => {
  await prepare(page,false)
  await answer(page)
  expect(await events(page)).toEqual([])
})

test('career self-check emits only consented start and result milestones', async ({page}) => {
  await prepare(page,true,'/career-risk-assessment')
  for (let i=0; i<6; i++) await page.locator('main fieldset').nth(i).getByRole('radio').first().check()
  await page.getByRole('button',{name:'See my results →'}).click()
  const rows=await events(page)
  expect(rows.map(r=>r.funnel_step)).toEqual(['assessment_started','assessment_completed'])
  expect(rows.every(r=>r.funnel_source==='career_risk')).toBeTruthy()
  expect(rows.every(r=>Object.keys(r).sort().join(',')==='funnel_source,funnel_step,page_location,page_referrer,send_to')).toBeTruthy()
})

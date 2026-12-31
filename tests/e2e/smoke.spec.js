// tests/e2e/smoke.spec.js
// Production smoke tests — every public page loads and key text is present.

import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  page.on('pageerror', err => { throw new Error(`Uncaught: ${err.message}`) })
  page.on('console', msg => {
    if (msg.type() === 'error' && !msg.text().includes('favicon')) {
      throw new Error(`Console error: ${msg.text()}`)
    }
  })
})

test('homepage loads with correct branding', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/LeO AI/)
  await expect(page.getByRole('heading', { name: /AI Anxiety.*AI Awareness/i })).toBeVisible()
  await expect(page.locator('#learning-tracks article')).toHaveCount(2)
  await expect(page.getByTestId('pricing-title-parents')).toHaveText('Parents & Caregivers')
  await expect(page.getByTestId('pricing-title-pro')).toHaveText('Professionals')
  // Protect the previously established homepage learning-tier presentation against accidental replacement.
  await expect(page.locator('#learning-tracks')).toBeVisible()
})

test('/parents route exists', async ({ page }) => {
  await page.goto('/parents')
  // Logged-out users may be redirected to login because this free course requires authentication.
  await expect(page).toHaveURL(/\/(parents|login|signup)(?:[/?#]|$)/)
  await expect(page.locator('body')).toBeVisible()
})

test('/pricing shows only Free and Professionals with one-time pricing', async ({ page }) => {
  await page.route('**/api/region', route=>route.fulfill({json:{country:'AU',region:'AU'}}))
  await page.goto('/pricing')
  // Pricing cards show the same named tier headings as the homepage, ahead of their prices.
  const expected = [['parents', 'Parents & Caregivers'], ['pro', 'Professionals']]
  for (const [key, title] of expected) {
    const heading = page.getByTestId(`pricing-title-${key}`)
    await expect(heading).toHaveText(title)
    await expect(heading).toBeVisible()
    const structure = await heading.evaluate(el => {
      const price = el.nextElementSibling
      return { tag: el.tagName.toLowerCase(), priceFollows: price?.textContent?.trim() || '' }
    })
    expect(structure.tag).toBe('h2')
    expect(structure.priceFollows.length).toBeGreaterThan(0)
  }
  await expect(page.getByTestId('public-offer-cards').locator('article')).toHaveCount(2)
  await expect(page.getByTestId('offer-price-pro')).toHaveText(/(?:\$149|US\$99|₹499|₱330)/)
  await expect(page.getByTestId('offer-pro').getByText(/One-time payment/)).toBeVisible()
})

test('protected routes redirect to login when logged out', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/(login|preview|signup)/)
})

test('checkout page handles missing tier param gracefully', async ({ page }) => {
  await page.goto('/checkout')
  await expect(page.locator('body')).toBeVisible()
})

test('success page handles missing session_id gracefully', async ({ page }) => {
  await page.goto('/success')
  await expect(page.getByText(/No payment session|verifying|Could not verify/i)).toBeVisible()
})

test('printable parent guide opens and offers PDF printing', async ({ page }) => {
  await page.goto('/parent-guide')
  await expect(page.getByRole('heading', { name: 'AI at Home' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Print or save as PDF/i })).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.paper')).toHaveCount(2)
  await expect(page.getByRole('heading', { name: "Do's" })).toBeVisible()
  await expect(page.getByRole('heading', { name: "Don'ts" })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Conversation Starters by Age' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Warning Signs Worth a Conversation' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Weekly Check-In Template' })).toBeVisible()
  // Both checklists should form balanced side-by-side columns on A4 with no overflow.
  const printLayout = await page.evaluate(() => {
    const pages = [...document.querySelectorAll('.paper')]
    const panels = [...document.querySelectorAll('.principlePanel')]
    const a = pages[0].getBoundingClientRect()
    const b = pages[1].getBoundingClientRect()
    const left = panels[0].getBoundingClientRect()
    const right = panels[1].getBoundingClientRect()
    const footer = pages[0].querySelector('.folio').getBoundingClientRect()
    return { pageOneHeight: a.height, pageTwoHeight: b.height, columnsAligned: Math.abs(left.top-right.top) < 2, twoColumns: right.left > left.right, footerInside: footer.bottom <= a.bottom+2 }
  })
  expect(printLayout.pageOneHeight).toBeLessThanOrEqual(printLayout.pageTwoHeight + 2)
  expect(printLayout.columnsAligned).toBe(true)
  expect(printLayout.twoColumns).toBe(true)
  expect(printLayout.footerInside).toBe(true)
  await expect(page.locator('.itemList').first().locator('li')).toHaveCount(10)
  await expect(page.locator('.itemList').nth(1).locator('li')).toHaveCount(10)
  await expect(page.locator('.ageList li')).toHaveCount(8)
  await expect(page.locator('.simpleList li')).toHaveCount(8)
  await expect(page.locator('.numbered li')).toHaveCount(4)
  await expect(page.locator('.tickList li')).toHaveCount(4)
  await expect(page.getByText('Try AI tools yourself — your personal experience makes every conversation better')).toBeVisible()
  await expect(page.getByText("Don't treat this as a one-time conversation — it needs to evolve as the technology does")).toBeVisible()
  await expect(page.locator('.screenTools')).toBeHidden()
  await expect(page.locator('.screen-tools')).toBeHidden()
})


test('brand typography is self-hosted and consistent on homepage and pricing', async ({ page }) => {
  for (const route of ['/', '/pricing']) {
    await page.goto(route)
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready
      const root = document.querySelector('.leo-font-root')
      const heading = document.querySelector('h1')
      const rootStyle = getComputedStyle(root)
      return {
        bodyVariable: rootStyle.getPropertyValue('--font-leo-body').trim(),
        headingVariable: rootStyle.getPropertyValue('--font-leo-display').trim(),
        headingFont: getComputedStyle(heading).fontFamily,
        bodyFont: rootStyle.fontFamily,
      }
    })
    expect(fonts.bodyVariable.length).toBeGreaterThan(3)
    expect(fonts.headingVariable.length).toBeGreaterThan(3)
    // Browsers quote fallback family names differently; verify the named primary families.
    expect(fonts.headingFont).toMatch(/Manrope/i)
    expect(fonts.bodyFont).toMatch(/DM.Sans/i)
  }
})

test('Journey workbook is gated for visitors without paid access', async ({ page }) => {
  await page.goto('/journey-guide')
  await expect(page.locator('body')).toBeVisible()
  await expect(page.getByText('Your practical AI workbook', { exact: true })).toHaveCount(0)
})

test('Journey completion flows to a distinct footer below the celebration', async ({ page }) => {
  await page.goto('/course-complete?track=journey')
  await expect(page.getByRole('heading', { name: /completed Starting the Journey/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /Explore The Pro/i })).toHaveAttribute('href', '/pricing')
  const geometry = await page.evaluate(() => {
    const main = document.querySelector('main').getBoundingClientRect()
    const footer = document.querySelector('footer').getBoundingClientRect()
    return { mainBottom: main.bottom, footerTop: footer.top, horizontalScroll: document.documentElement.scrollWidth > window.innerWidth + 2 }
  })
  expect(geometry.footerTop).toBeGreaterThanOrEqual(geometry.mainBottom - 2)
  expect(geometry.horizontalScroll).toBe(false)
})

test('learning paths provide direct enrolment, intelligence remains optional', async ({page})=>{
 await page.goto('/')
 const paths=page.locator('#learning-tracks')
 await expect(paths.getByRole('link',{name:/Enrol free/})).toHaveAttribute('href','/signup?redirect=/parents')
 await expect(paths.getByRole('link',{name:/Try 30 days of introductory learning/})).toHaveAttribute('href','/signup?redirect=/dashboard')
 await expect(paths.getByRole('link',{name:/Enrol now/})).toHaveAttribute('href','/checkout?tier=pro')
 await expect(paths.getByRole('link',{name:/Career Intelligence/})).toHaveAttribute('href','/career-readiness')
 await expect(paths.getByRole('link',{name:/Business AI Intelligence/})).toHaveAttribute('href','/business-intelligence')
})
test('optional intelligence forms are usable and show a registration gate',async ({page})=>{
 for(const [path,labels] of [['/career-readiness',['Current role','Industry','Years of experience','Key responsibilities']],['/business-intelligence',['Business type','Industry','Team size','Workflows and challenges']]]){
  await page.route('**/api/intelligence',async route=>{
   const request=route.request().postDataJSON()
   expect(request.stage).toBe('preview')
   expect(Object.keys(request.context)).toHaveLength(4)
   await route.fulfill({json:{title:'Example test insight',summary:'Test fixture only',sections:[{heading:'Opportunity',body:'Build a safe pilot.'}]}})
  })
  await page.goto(path)
  await expect(page.getByRole('button',{name:/Get free initial insights/})).toBeDisabled()
  for(const label of labels)await page.getByLabel(label,{exact:true}).fill('Example '+label)
  await page.getByRole('button',{name:/Get free initial insights/}).click()
  await expect(page.getByRole('heading',{name:'Example test insight'})).toBeVisible()
  await expect(page.getByRole('button',{name:/Register free for full report/})).toBeVisible()
  await page.getByRole('button',{name:/Register free for full report/}).click()
  await expect(page).toHaveURL(/\/signup\?redirect=/)
  await page.unroute('**/api/intelligence')
 }
})
test('intelligence API rejects invalid inputs and anonymous full reports', async ({request})=>{
 const invalid=await request.post('/api/intelligence',{data:{kind:'career',stage:'preview',context:{}}})
 expect(invalid.status()).toBe(400)
 const denied=await request.post('/api/intelligence',{data:{kind:'career',stage:'full',context:{role:'Manager',industry:'Telecommunications',experience:'15 years',responsibilities:'Reporting and governance'}}})
 expect(denied.status()).toBe(401)
})

test('public syllabus exposes all twenty modules and four worked examples',async ({page})=>{
 await page.route('**/api/region',route=>route.fulfill({json:{country:'AU',region:'AU'}}))
 await page.goto('/curriculum')
 await expect(page.locator('#full-syllabus article')).toHaveCount(20)
 await expect(page.locator('#full-syllabus').getByText('Professionals',{exact:true})).toHaveCount(20)
 await expect(page.locator('#samples article')).toHaveCount(4)
 await expect(page.locator('#transformation-example').getByRole('heading',{name:'Business Analyst (BA)',exact:true})).toBeVisible()
 await expect(page.locator('#transformation-example').getByRole('heading',{name:'Developer',exact:true})).toBeVisible()
 await expect(page.locator('#transformation-example').getByRole('heading',{name:'Knowledge Manager (KM)',exact:true})).toBeVisible()
 await expect(page.locator('#samples').getByText(/not testimonials, client projects/)).toBeVisible()
 await page.goto('/')
 await expect(page.locator('#curriculum').getByRole('link',{name:/AI-enabled large program transformation/})).toHaveAttribute('href','/curriculum#transformation-example')
 await expect(page.locator('#learning-tracks').getByText(/^(AUD|USD|INR|PHP)$/)).toHaveCount(1)
 await expect(page.locator('#learning-tracks').getByRole('link',{name:/Read the free family guide/})).toHaveAttribute('href','/parent-guide')
})

test('shared branding and public family guide return navigation',async ({page})=>{
 for(const path of ['/','/pricing','/about','/curriculum','/login','/signup','/checkout?tier=pro']){
  await page.goto(path)
  const logos=page.locator('[data-leo-logo="true"] img:visible')
  await expect(logos.first()).toBeVisible()
  await expect(logos.first()).toHaveAttribute('src','/favicon.svg?v=5')
 }
 await page.goto('/')
 await page.locator('#learning-tracks').getByRole('link',{name:/Read the free family guide/}).click()
 await expect(page).toHaveURL(/\/parent-guide$/)
 await page.getByRole('link',{name:/Back to learning paths/}).click()
 await expect(page).toHaveURL(/\/#learning-tracks$/)
 await page.goto('/curriculum')
 await page.locator('#family-guide').getByRole('link',{name:/Read the free family guide/}).click()
 await expect(page).toHaveURL(/\/parent-guide\?from=curriculum$/)
 await page.getByRole('link',{name:/Back to curriculum/}).click()
 await expect(page).toHaveURL(/\/curriculum#family-guide$/)
 await page.goto('/parent-guide?from=parents')
 await expect(page.getByRole('link',{name:/Back to parent lessons/})).toHaveAttribute('href','/parents')
 await page.goto('/parent-guide?from=https://example.com')
 await expect(page.getByRole('link',{name:/Back to learning paths/})).toHaveAttribute('href','/#learning-tracks')
})

test('homepage uses a single-line desktop hero and compact enrolment cards', async ({ page }) => {
  await page.route('**/api/region', route=>route.fulfill({json:{country:'AU',region:'AU'}}))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const parts = await page.locator('#homepage-hero h1').evaluate(el => {
    const a = el.querySelector('[data-hero-part="anxiety"]').getBoundingClientRect()
    const b = el.querySelector('[data-hero-part="awareness"]').getBoundingClientRect()
    return { sameLine: Math.abs(a.top-b.top) < 2, headingFits: b.right <= el.getBoundingClientRect().right + 1 }
  })
  expect(parts.sameLine).toBe(true)
  expect(parts.headingFits).toBe(true)
  const cards = page.locator('#learning-tracks article')
  await expect(cards).toHaveCount(2)
  for (const card of await cards.all()) {
    const button = card.getByRole('link').last()
    await expect(button).toBeVisible()
    const box = await button.boundingBox()
    expect(box.y + box.height).toBeLessThan(900)
  }
  await page.setViewportSize({ width: 375, height: 812 })
  await expect(page.locator('#homepage-hero h1')).toBeVisible()
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
  expect(fits).toBe(true)
})


test('legacy progress API denies anonymous access and writes', async ({ request }) => {
  const get = await request.get('/api/progress?userId=00000000-0000-0000-0000-000000000000')
  expect(get.status()).toBe(401)
  const post = await request.post('/api/progress', {data:{userId:'00000000-0000-0000-0000-000000000000',lessonId:'m17-l1',moduleId:'module-17',completed:true}})
  expect(post.status()).toBe(401)
})

test('all four regions show the approved amount on home, pricing and checkout', async ({page})=>{
  for (const [region,label] of [['AU','$149 AUD'],['US','US$99 USD'],['IN','₹499 INR'],['PH','₱330 PHP']]) {
    await page.route('**/api/region', route=>route.fulfill({json:{region,country:region}}))
    for (const path of ['/','/pricing']) {
      await page.goto(path)
      await expect(page.getByTestId('offer-price-pro')).toHaveText(label)
      await expect(page.getByTestId('public-offer-cards').locator('article')).toHaveCount(2)
    }
    // An arbitrary URL region must not change the real checkout region.
    await page.goto('/checkout?tier=pro&region='+(region==='IN'?'US':'IN'))
    await expect(page.getByText(label,{exact:true}).first()).toBeVisible()
    await expect(page.getByRole('heading',{name:/You're enrolling in Professionals/})).toBeVisible()
    await page.unroute('**/api/region')
  }
})
test('Hindi and Filipino offer copy has two complete offers and matching local prices',async ({page})=>{
 for(const [lang,region,label,free,pro] of [['hi','IN','₹499 INR','माता-पिता और देखभालकर्ता','पेशेवर'],['tl','PH','₱330 PHP','Mga Magulang at Tagapag-alaga','Mga Propesyonal']]){
   await page.route('**/api/region',route=>route.fulfill({json:{region,country:region}}))
   await page.goto('/')
   await page.getByRole('combobox',{name:'Offer language'}).selectOption(lang)
   await page.goto('/pricing')
   await expect(page.getByRole('combobox',{name:'Offer language'})).toHaveValue(lang)
   await expect(page.getByTestId('pricing-title-parents')).toHaveText(free)
   await expect(page.getByTestId('pricing-title-pro')).toHaveText(pro)
   await expect(page.getByTestId('offer-price-pro')).toHaveText(label)
   await expect(page.getByTestId('public-offer-cards').locator('article')).toHaveCount(2)
   await page.unroute('**/api/region')
 }
})
test('old checkout links show the single Professionals offer',async ({page})=>{
 await page.goto('/checkout?tier=journey')
 await expect(page.getByRole('heading',{name:/You're enrolling in Professionals/})).toBeVisible()
})
test('account provisioning and checkout both reject anonymous requests', async ({request})=>{
 const profile=await request.post('/api/ensure-profile',{data:{selected_tier:'pro'}})
 expect(profile.status()).toBe(401)
 const checkout=await request.post('/api/create-checkout-session',{data:{tierId:'pro',region:'IN'}})
 // CI uses placeholder keys; authenticated production attempts are separately
 // verified by the server. Missing configuration must also fail closed.
 expect([401,503]).toContain(checkout.status())
})

test('guided course chooser recommends family, free exploration or professional learning without payment', async ({page})=>{
  for(const path of ['/','/pricing']){
    await page.goto(path)
    const guide=page.getByTestId('path-guide')
    await expect(guide.getByRole('button',{name:/Not sure which course/})).toBeVisible()
    await guide.getByRole('button',{name:/Not sure which course/}).click()
    await guide.getByTestId('guide-option-family').click()
    await expect(guide.getByTestId('guide-result')).toContainText('Parents & Caregivers — free')
    await expect(guide.getByRole('link',{name:/See the free course/})).toHaveAttribute('href','#family-course')
    await guide.getByRole('button',{name:'Start again'}).click()
    await guide.getByTestId('guide-option-work').click()
    await guide.getByTestId('guide-option-starter').click()
    await expect(guide.getByTestId('guide-result')).toContainText('Try the free tools first')
    await expect(guide.getByRole('link',{name:/Open the free toolkit/})).toHaveAttribute('href','/practical-toolkit')
    await guide.getByRole('button',{name:'Start again'}).click()
    await guide.getByTestId('guide-option-work').click()
    await guide.getByTestId('guide-option-structured').click()
    await expect(guide.getByTestId('guide-result')).toContainText('Professionals is your best fit')
    await expect(guide.getByRole('link',{name:/See Professionals/})).toHaveAttribute('href','#professional-course')
    await guide.getByRole('button',{name:'Start again'}).click()
    await guide.getByTestId('guide-option-explore').click()
    await expect(guide.getByTestId('guide-result')).toContainText('Try the free tools first')
  }
})
test('offer primary buttons retain accessible contrast in light and dark; mobile offers fit',async ({page})=>{
  await page.setViewportSize({width:375,height:812})
  await page.goto('/pricing')
  await expect(page.getByTestId('pricing-title-parents')).toHaveText('Parents & Caregivers')
  await expect(page.getByTestId('offer-price-parents')).toContainText('Free')
  await expect(page.getByTestId('offer-parents').getByRole('heading')).toHaveCount(1)
  for(const theme of ['light','dark']){
    await page.evaluate(t=>document.documentElement.setAttribute('data-theme',t),theme)
    for(const id of ['offer-primary-parents','offer-primary-pro']){
      const button=page.getByTestId(id)
      const ratio=await button.evaluate(el=>{
        const getL=c=>{
          const nums=c.match(/\d+(?:\.\d+)?/g).slice(0,3).map(x=>Number(x)/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4))
          return .2126*nums[0]+.7152*nums[1]+.0722*nums[2]
        }
        const css=getComputedStyle(el),a=getL(css.color),b=getL(css.backgroundColor)
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
      })
      expect(ratio).toBeGreaterThanOrEqual(4.5)
      expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44)
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  }
})


test('public AI design principles present ten principles and copy-ready companion instructions', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'AI Design Principles →', exact: true }).click()
  await expect(page).toHaveURL(/\/ai-design-principles$/)
  await expect(page.getByRole('heading', { name: 'Our 10 AI Design Principles' })).toBeVisible()
  await expect(page.getByTestId('design-principle')).toHaveCount(10)
  const prompt = page.getByLabel('Complete AI companion prompt')
  await expect(prompt).toBeVisible()
  await expect(prompt).toHaveAttribute('readonly', '')
  const text = await prompt.inputValue()
  expect(text).toContain('Learning Online (www.learningonline.ai)')
  for (const heading of await page.getByTestId('design-principle').locator('h4').allTextContents()) {
    expect(text).toContain(heading)
  }
  // Verify actual copy payload using an isolated deterministic clipboard stub.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async value => { window.__leoClipboard = value }
    } })
  })
  await page.getByRole('button', { name: 'Copy all 10 principles' }).click()
  await expect(page.getByRole('status')).toHaveText('Copied. Paste into your AI companion.')
  expect(await page.evaluate(() => window.__leoClipboard)).toBe(text)
  // Report selection instead of claiming copy success when clipboard permission fails.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async () => { throw new Error('Denied in test') }
    } })
  })
  await page.getByRole('button', { name: 'Copy all 10 principles' }).click()
  await expect(page.getByRole('status')).toHaveText('Prompt selected. Use your device’s Copy command.')
  expect(await prompt.evaluate(el => el.selectionStart === 0 && el.selectionEnd === el.value.length)).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true)
})


test('Singapore VPN mismatch has a country correction, and selection survives navigation to checkout', async ({page})=>{
  await page.route('**/api/region', route=>route.fulfill({json:{country:'SG',region:null}}))
  await page.goto('/pricing')
  await expect(page.getByTestId('offer-price-pro')).toHaveText('Select your country for pricing')
  const select=page.getByRole('combobox',{name:'Select your pricing region'})
  await select.selectOption('PH')
  await expect(page.getByTestId('offer-price-pro')).toHaveText('₱330 PHP')
  await page.getByTestId('offer-primary-pro').click()
  await expect(page.getByRole('combobox',{name:'Billing country'})).toHaveValue('PH')
  await expect(page.getByText('₱330 PHP',{exact:true})).toBeVisible()
  await expect(page.getByRole('checkbox',{name:/I confirm this is my billing country/})).not.toBeChecked()
  await page.getByRole('combobox',{name:'Billing country'}).selectOption('IN')
  await expect(page.getByText('₹499 INR',{exact:true})).toBeVisible()
  await page.reload()
  await expect(page.getByRole('combobox',{name:'Billing country'})).toHaveValue('IN')
  await expect(page.getByText('₹499 INR',{exact:true})).toBeVisible()
  await page.getByRole('combobox',{name:'Billing country'}).selectOption('')
  await expect(page.getByText('Select billing country',{exact:true})).toBeVisible()
})

test('auto region refreshes after changing connection and failures do not imply Australia',async ({page})=>{
  let region='AU'
  let failed=false
  await page.route('**/api/region',route=>route.fulfill({json:failed?{country:null,region:null}:{country:region,region}}))
  await page.goto('/pricing')
  await expect(page.getByTestId('offer-price-pro')).toHaveText('$149 AUD')
  region='PH'
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await expect(page.getByTestId('offer-price-pro')).toHaveText('₱330 PHP')
  region='IN'
  await page.evaluate(()=>window.dispatchEvent(new Event('online')))
  await expect(page.getByTestId('offer-price-pro')).toHaveText('₹499 INR')
  failed=true
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await expect(page.getByTestId('offer-price-pro')).toHaveText('Select your country for pricing')
})

test('URL preview does not pass a requested country to checkout',async ({page})=>{
  await page.route('**/api/region',route=>route.fulfill({json:{country:'SG',region:null}}))
  await page.goto('/pricing?region=IN')
  await expect(page.getByTestId('offer-price-pro')).toHaveText('₹499 INR')
  await page.goto('/checkout?tier=pro&region=IN')
  await expect(page.getByText('Select billing country',{exact:true})).toBeVisible()
  await expect(page.getByRole('combobox',{name:'Billing country'})).toHaveValue('')
})

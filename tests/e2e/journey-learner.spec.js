// Authenticated Starting the Journey regression.
// A new sandbox-only paid Journey fixture is used for each test.
import { test, expect, login } from './sandbox-test'

test('Journey learner can resume, use practice activities and access the printable workbook', async ({ page, sandbox }) => {
  test.setTimeout(60000)
  const account = await sandbox.account({ tier: 'journey', paid: true })
  await login(page, account)

  // Journey users must see twelve modules and no Pro-only enterprise modules.
  await expect(page.getByText('AI Foundations', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('AI Security & Data Protection', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /Open workbook/i })).toBeVisible()

  await page.goto('/dashboard?lesson=m1-l3#course')
  await expect(page.getByTestId('journey-lesson-practice')).toBeVisible()
  await expect(page.getByTestId('journey-practice')).toBeVisible()
  await expect(page.getByRole('link', { name: /Printable Journey Workbook/i })).toHaveCount(0)

  await page.goto('/dashboard?lesson=m17-l2#course')
  await expect(page.getByTestId('course-reading-pane').getByRole('heading',{level:1,exact:true,name:'Defensive response: from warning sign to recovery'})).toBeVisible()
  await expect(page.getByRole('region',{name:'Module simulation and framework'})).toBeVisible()
  await expect(page.getByText('Securing AI systems and defensive operations',{exact:true})).toHaveCount(0)
  await page.goto('/journey-guide')
  await expect(page.getByText('Your practical AI workbook')).toBeVisible()
  await expect(page.locator('.exercise')).toHaveCount(12)
  await expect(page.getByRole('button', { name: /Print or save as PDF/i })).toBeVisible()
  await expect(page.getByRole('link',{name:'← Back to dashboard'})).toHaveAttribute('href','/dashboard#home')
  await page.setViewportSize({width:390,height:844})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy()
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.screenTools')).toBeHidden()
  await expect(page.locator('.notesLine').first()).toBeVisible()
})


test('mobile learner navigation: dashboard, homepage, account, module drawer and sign out', async ({ page, sandbox }) => {
  test.setTimeout(60000)
  const account = await sandbox.account({ tier: 'journey', paid: true })
  await login(page, account)
  await page.goto('/dashboard?lesson=m1-l1#course')
  await page.setViewportSize({width:360,height:800})
  const header = page.getByTestId('mobile-course-header')
  await expect(header).toBeVisible()
  await expect(header.getByRole('button',{name:'Sign out',exact:true})).toBeVisible()
  await expect(header.getByRole('link',{name:'Home',exact:true})).toHaveAttribute('href','/')
  const pane = page.getByTestId('course-reading-pane')
  await expect(pane).toBeVisible()
  expect(await pane.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy()
  await header.getByRole('button',{name:'Open course modules'}).click()
  const drawer=page.locator('#course-module-drawer')
  await expect(drawer.getByRole('button',{name:'Dashboard',exact:true})).toBeVisible()
  await drawer.getByRole('button',{name:'Dashboard',exact:true}).click()
  await expect(page.getByRole('heading',{name:/Welcome back/})).toBeVisible()
  await page.goto('/dashboard?lesson=m1-l1#course')
  await header.getByRole('button',{name:'Account',exact:true}).click()
  await expect(page).toHaveURL(/#account/)
  await page.goto('/dashboard?lesson=m1-l1#course')
  await header.getByRole('link',{name:'Home',exact:true}).click()
  await expect(page).toHaveURL(/\/$/)
  await page.goto('/dashboard?lesson=m1-l1#course')
  await header.getByRole('button',{name:'Sign out',exact:true}).click()
  await expect(page).toHaveURL(/\/$/, {timeout:15000})
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login/, {timeout:15000})
})

test('a browser payment_success query cannot grant paid access', async ({ page, sandbox }) => {
  const account = await sandbox.account()
  await login(page, account)
  await page.goto('/checkout?tier=pro&payment_success=true')
  // Local test traffic has no trusted Vercel country. Unknown pricing must
  // disable payment until the user explicitly confirms their billing country.
  await expect(page.getByRole('button', { name: 'Price unavailable' })).toBeDisabled()
  await page.getByRole('combobox',{name:'Billing country'}).selectOption('AU')
  await page.getByRole('checkbox',{name:/I confirm this is my billing country/}).check()
  await expect(page.getByRole('button', { name: /Pay .* Securely/i })).toBeEnabled()
  const { data, error } = await sandbox.admin.from('users_profile').select('selected_tier').eq('id', account.id).single()
  if (error) throw new Error(error.message)
  expect(data.selected_tier).toBe('parents')
  const purchases = await sandbox.admin.from('purchases').select('id').eq('user_id', account.id)
  if (purchases.error) throw new Error(purchases.error.message)
  expect(purchases.data).toHaveLength(0)
})


test('new account persists real complimentary Journey without a paid purchase',async({page,sandbox})=>{
  test.setTimeout(90000)
  const account=sandbox.signupIdentity()
  await page.goto('/signup?redirect=/dashboard')
  await page.getByPlaceholder('Your name').fill('Sandbox Signup')
  await page.getByPlaceholder('you@company.com').fill(account.email)
  await page.getByPlaceholder('Min 8 characters').fill(account.password)
  await page.locator('input[type="password"]').last().fill(account.password)
  await page.locator('form button[type="submit"]').click()
  await expect(page).toHaveURL(/\/dashboard/,{timeout:30000})
  let saved
  await expect.poll(async()=>{
    const {data,error}=await sandbox.admin.from('users_profile').select('id,selected_tier,journey_expires_at').eq('email',account.email).maybeSingle()
    if(error)throw Error(error.message)
    saved=data
    return data?.selected_tier
  },{timeout:20000}).toBe('journey')
  expect(new Date(saved.journey_expires_at).getTime()).toBeGreaterThan(Date.now()+86400000)
  const {data,error}=await sandbox.admin.from('purchases').select('id').eq('user_id',saved.id)
  if(error)throw Error(error.message)
  expect(data).toHaveLength(0)
})

test('local production-equivalent grants reject direct paid tier writes and purchase insertion',async({sandbox})=>{
  const account=await sandbox.account()
  const {auth}=await sandbox.client(account)
  const allowed=await auth.from('users_profile').update({full_name:'Sandbox Renamed'}).eq('id',account.id).select('full_name').single()
  expect(allowed.error).toBeNull()
  expect(allowed.data.full_name).toBe('Sandbox Renamed')
  const forged=await auth.from('users_profile').update({selected_tier:'pro',is_admin:true,journey_expires_at:null}).eq('id',account.id)
  expect(forged.error).not.toBeNull()
  const purchase=await auth.from('purchases').insert({user_id:account.id,tier:'pro',payment_status:'completed',amount:0})
  expect(purchase.error).not.toBeNull()
  const {data,error}=await sandbox.admin.from('users_profile').select('selected_tier,is_admin').eq('id',account.id).single()
  if(error)throw Error(error.message)
  expect(data).toEqual({selected_tier:'parents',is_admin:false})
  const other=await sandbox.account({tier:'journey',paid:true})
  const foreign=await auth.from('users_profile').select('id').eq('id',other.id)
  expect(foreign.error).toBeNull()
  expect(foreign.data).toHaveLength(0)
})

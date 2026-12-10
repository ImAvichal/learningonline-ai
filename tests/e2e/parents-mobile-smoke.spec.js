import { test, expect } from '@playwright/test'

// Isolated browser fixture: no real user accounts, writes or live Supabase calls.
// The browser sees a synthetic session and mocked profile/progress responses.
test('parents mobile smoke: all nine lessons fit, tables scroll locally and exit controls work', async ({page})=>{
  const origin = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://example.supabase.co'
  const storageKey = 'sb-'+new URL(origin).hostname.split('.')[0]+'-auth-token'
  const id='00000000-0000-4000-8000-000000000042'
  const authUser={id,aud:'authenticated',role:'authenticated',email:'fixture@example.invalid',app_metadata:{},user_metadata:{},created_at:'2025-01-01T00:00:00Z'}
  const jwtPart=o=>Buffer.from(JSON.stringify(o)).toString('base64url')
  const exp=Math.floor(Date.now()/1000)+3600
  const session={access_token:jwtPart({alg:'HS256',typ:'JWT'})+'.'+jwtPart({sub:id,aud:'authenticated',role:'authenticated',exp})+'.fixture',refresh_token:'fixture-refresh',token_type:'bearer',expires_in:3600,expires_at:exp,user:authUser}
  await page.addInitScript(({key,session})=>{
    if(!sessionStorage.getItem('parent-fixture-seeded')){
      localStorage.setItem(key,JSON.stringify(session))
      sessionStorage.setItem('parent-fixture-seeded','1')
    }
  },{key:storageKey,session})
  await page.route(url=>url.origin===new URL(origin).origin,async route=>{
    const req=route.request(),url=new URL(req.url())
    const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PATCH,OPTIONS','content-type':'application/json'}
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers})
    if(url.pathname.endsWith('/logout'))return route.fulfill({status:204,headers})
    if(url.pathname.endsWith('/user'))return route.fulfill({status:200,headers,json:authUser})
    if(url.pathname.endsWith('/users_profile'))return route.fulfill({status:200,headers,json:{id,email:authUser.email,full_name:'Fixture Parent',selected_tier:'parents',user_type:'parents'}})
    return route.fulfill({status:200,headers,json:[]})
  })
  await page.setViewportSize({width:360,height:800})
  await page.goto('/parents')
  const selector=page.locator('#parent-lesson-selector')
  await expect(selector).toBeVisible({timeout:15000})
  const nav=page.getByRole('navigation',{name:'Parent course navigation'})
  await expect(nav.getByRole('link',{name:'Home',exact:true})).toHaveAttribute('href','/')
  await expect(nav.getByRole('link',{name:'Dashboard',exact:true})).toHaveAttribute('href','/dashboard#home')
  await expect(nav.getByRole('link',{name:'Parent guide',exact:true})).toHaveAttribute('href','/parent-guide?from=parents')
  const pane=page.getByTestId('parent-reading-pane')
  for(let i=0;i<9;i++){
    await selector.selectOption(String(i))
    await expect(page.getByTestId('parent-lesson-title')).toBeVisible()
    await expect(page.getByRole('region',{name:'Family scenario'})).toBeVisible()
    expect(await pane.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy()
    const overflow=await pane.locator('.parent-lesson-body').evaluate(el=>el.scrollWidth>el.clientWidth+1)
    expect(overflow).toBeFalsy()
  }
  await selector.selectOption('0')
  const table=page.locator('.parent-table-wide').first()
  await expect(table).toBeVisible()
  expect(await table.evaluate(el=>el.scrollWidth>el.clientWidth)).toBeTruthy()
  await nav.getByRole('button',{name:'Sign out',exact:true}).click()
  await expect(page).toHaveURL(/\/$/,{timeout:15000})
  await page.goto('/parents')
  await expect(page).toHaveURL(/\/login\?redirect=/,{timeout:15000})
})

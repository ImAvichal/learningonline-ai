import { test, expect } from '@playwright/test'
import fs from 'node:fs/promises'
import { MODULES, getLessonsForTier } from '../../data/modules'
import { LESSON_RECAPS } from '../../data/lesson-recaps.mjs'
import { prepareLesson } from '../../lib/lesson-navigation.mjs'

// Synthetic browser fixture modeled on the existing parents-mobile smoke test.
// Every Supabase request is intercepted locally. No production login or real writes.
async function fixture(page,tier,completed=[]){
 const origin=process.env.NEXT_PUBLIC_SUPABASE_URL||'https://example.supabase.co'
 const key='sb-'+new URL(origin).hostname.split('.')[0]+'-auth-token'
 const id='00000000-0000-4000-8000-000000000043'
 const authUser={id,aud:'authenticated',role:'authenticated',email:'fixture@example.invalid',app_metadata:{},user_metadata:{},created_at:'2025-01-01T00:00:00Z'}
 const part=o=>Buffer.from(JSON.stringify(o)).toString('base64url')
 const exp=Math.floor(Date.now()/1000)+3600
 const session={access_token:part({alg:'HS256',typ:'JWT'})+'.'+part({sub:id,aud:'authenticated',role:'authenticated',exp})+'.fixture',refresh_token:'fixture-refresh',token_type:'bearer',expires_in:3600,expires_at:exp,user:authUser}
 const done=new Set(completed),writes=[]
 await page.addInitScript(({key,session})=>{
  if(!sessionStorage.getItem('learning-fixture-seeded')){localStorage.setItem(key,JSON.stringify(session));sessionStorage.setItem('learning-fixture-seeded','1')}
  localStorage.setItem('leo_consent',JSON.stringify({analytics:false,ad:false}))
 },{key,session})
 await page.route(/googletagmanager\.com|google-analytics\.com|doubleclick\.net|googleadservices\.com|googlesyndication\.com/,r=>r.abort())
 await page.route(url=>url.origin===new URL(origin).origin,async route=>{
  const req=route.request(),url=new URL(req.url())
  const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PATCH,OPTIONS','content-type':'application/json'}
  if(req.method()==='OPTIONS'||url.pathname.endsWith('/logout'))return route.fulfill({status:204,headers})
  if(url.pathname.endsWith('/user'))return route.fulfill({status:200,headers,json:authUser})
  if(url.pathname.endsWith('/users_profile'))return route.fulfill({status:200,headers,json:{id,email:authUser.email,full_name:'Fixture Learner',selected_tier:tier,user_type:tier}})
  if(url.pathname.endsWith('/course_progress')){
   if(req.method()==='POST'){const data=req.postDataJSON();writes.push(data);done.add(data.lesson_id);return route.fulfill({status:201,headers,json:[]})}
   return route.fulfill({status:200,headers,json:[...done].map(lesson_id=>({lesson_id}))})
  }
  if(url.pathname.endsWith('/purchases'))return route.fulfill({status:200,headers,json:null})
  return route.fulfill({status:200,headers,json:[]})
 })
 return writes
}
function filesInZip(bytes){
 const files=new Map()
 let offset=0
 while(offset+30<=bytes.length&&bytes.readUInt32LE(offset)===0x04034b50){
  const size=bytes.readUInt32LE(offset+18),nameLen=bytes.readUInt16LE(offset+26),extra=bytes.readUInt16LE(offset+28)
  const name=bytes.subarray(offset+30,offset+30+nameLen).toString('utf8')
  const start=offset+30+nameLen+extra
  files.set(name,bytes.subarray(start,start+size).toString('utf8'));offset=start+size
 }
 expect(bytes.readUInt32LE(offset)).toBe(0x02014b50)
 return files
}
async function download(page,name){
 const promise=page.waitForEvent('download')
 await page.getByRole('region',{name:'Module resources'}).getByRole('button',{name}).click()
 const file=await promise
 return {name:file.suggestedFilename(),bytes:await fs.readFile(await file.path())}
}
async function readable(page,locator){
 const ratio=await locator.evaluate(el=>{
  const rgb=v=>v.match(/[\d.]+/g).map(Number)
  const fg=rgb(getComputedStyle(el).color);let node=el,bg
  while(node){const c=rgb(getComputedStyle(node).backgroundColor);if(c.length===3||c[3]===1){bg=c;break}node=node.parentElement}
  if(!bg)throw Error('No opaque background')
  const lum=a=>a.slice(0,3).reduce((sum,c,i)=>{let n=c/255;return sum+(n<=.04045?n/12.92:((n+.055)/1.055)**2.4)*[.2126,.7152,.0722][i]},0)
  return (Math.max(lum(fg),lum(bg))+.05)/(Math.min(lum(fg),lum(bg))+.05)
 })
 expect(ratio).toBeGreaterThanOrEqual(4.5)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy()
}
test('all 45 lesson IDs have authored recaps and stable navigable topic anchors',()=>{
 const lessons=MODULES.flatMap(m=>m.lessons)
 expect(lessons).toHaveLength(36);expect(Object.keys(LESSON_RECAPS)).toHaveLength(45)
 for(const l of lessons){expect(LESSON_RECAPS[l.id].length).toBeGreaterThanOrEqual(2);const p=prepareLesson(l.content,l.id);expect(p.topics.length).toBeGreaterThan(0);expect(new Set(p.topics.map(t=>t.id)).size).toBe(p.topics.length);for(const t of p.topics)expect(p.html).toContain('id="'+t.id+'"')}
 for(let i=1;i<=9;i++)expect(LESSON_RECAPS['p-l'+i].length).toBeGreaterThanOrEqual(2)
})
test('Journey real course: resume, lesson map, topic navigation, recap, module ZIP and exact saved progress',async({page})=>{
 const writes=await fixture(page,'journey',['m1-l1'])
 await page.goto('/dashboard#course')
 await expect(page.getByRole('heading',{name:'Types of AI Models and When to Use Each'})).toBeVisible({timeout:15000})
 const hero=page.getByRole('region',{name:'Module overview'})
 await expect(hero.getByRole('progressbar',{name:'Module progress'})).toHaveAttribute('aria-valuenow','33')
 const recap=page.getByRole('region',{name:'Lesson recap'})
 await expect(recap).toContainText('Introduction to AI')
 await expect(recap).toContainText('1 of 3 lessons marked complete')
 const inline=page.locator('details:has(> summary:has-text("In this lesson"))').first()
 if(await inline.isVisible())await inline.locator('summary').click()
 const topic=page.getByRole('navigation',{name:'In this lesson'}).filter({visible:true}).getByRole('button',{name:'The Model Landscape',exact:true})
 await topic.click()
 await expect(page).toHaveURL(/#course$/)
 await expect(page.locator('h2[id^="leo-topic-m1-l2"]')).toBeVisible()
 const lesson=await download(page,/Download lesson notes/)
 expect(lesson.name).toBe('leo-ai-m1-l2-notes.md')
 expect(lesson.bytes.toString()).toContain('What you’ve learned')
 const module=await download(page,/Download module pack/)
 const moduleFiles=filesInZip(module.bytes)
 expect([...moduleFiles.keys()]).toEqual(['READ-ME.txt','m1-l1.md','m1-l2.md','m1-l3.md'])
 const course=await download(page,/Download my course pack/)
 const allowed=getLessonsForTier('journey').map(l=>l.id+'.md')
 expect([...filesInZip(course.bytes).keys()]).toEqual(['READ-ME.txt',...allowed])
 expect(writes).toHaveLength(0)
 await page.getByRole('button',{name:/Mark Complete/}).click()
 await expect(page.getByRole('heading',{name:'Tokens: The Currency of AI'})).toBeVisible()
 expect(writes).toEqual([{user_id:'00000000-0000-4000-8000-000000000043',lesson_id:'m1-l2',module_id:'module-1',completed:true}])
 await expect(hero.getByRole('progressbar')).toHaveAttribute('aria-valuenow','67')
 await expect(recap).toContainText('2 of 3 lessons marked complete')
 await page.reload()
 await expect(page.getByRole('heading',{name:'Tokens: The Currency of AI'})).toBeVisible()
 await readable(page,hero.getByRole('heading',{name:'AI Foundations'}))
 await readable(page,page.getByRole('region',{name:'Module resources'}).getByRole('button',{name:/Download module pack/}))
})
test('Journey excludes Pro-only lessons from mixed-module downloads and direct lesson URLs',async({page})=>{
 const writes=await fixture(page,'journey',[])
 await page.goto('/dashboard?lesson=m17-l2#course')
 await expect(page.getByRole('heading',{name:'Defensive response: from warning sign to recovery',exact:true}).first()).toBeVisible({timeout:15000})
 const pack=await download(page,/Download module pack/)
 expect([...filesInZip(pack.bytes).keys()]).toEqual(['READ-ME.txt','m17-l1.md','m17-l2.md'])
 await page.goto('/dashboard?lesson=m17-l3#course')
 await expect(page.getByRole('heading',{name:'Introduction to AI: What It Is and Isn\'t',exact:true})).toBeVisible()
 await expect(page.getByRole('heading',{name:'Securing AI systems and defensive operations',exact:true})).toHaveCount(0)
 expect(writes).toHaveLength(0)
})
test('Pro real course: all entitled lessons in offline pack, with existing quiz flow intact',async({page})=>{
 const writes=await fixture(page,'pro',['m1-l1','m1-l2'])
 await page.goto('/dashboard?lesson=m1-l3#course')
 await expect(page.getByRole('heading',{name:'Tokens: The Currency of AI'})).toBeVisible({timeout:15000})
 const pack=await download(page,/Download my course pack/)
 expect([...filesInZip(pack.bytes).keys()]).toEqual(['READ-ME.txt',...getLessonsForTier('pro').map(l=>l.id+'.md')])
 expect(writes).toHaveLength(0)
 await page.getByRole('button',{name:/Mark Complete/}).click()
 await expect(page.getByRole('heading',{name:/Module Quiz: AI Foundations/})).toBeVisible()
 expect(writes[0].lesson_id).toBe('m1-l3')
 await expect(page.getByRole('heading',{name:/Question 1 of/})).toBeVisible()
})
test('Parents real course: saved resume, nine-lesson offline pack, recap and completion',async({page})=>{
 const writes=await fixture(page,'parents',Array.from({length:8},(_,i)=>'p-l'+(i+1)))
 await page.goto('/parents')
 await expect(page.getByTestId('parent-lesson-title')).toHaveText('Kids and AI Chatbots — A Practical Guide',{timeout:15000})
 const hero=page.getByRole('region',{name:'Module overview'})
 await expect(hero.getByRole('progressbar')).toHaveAttribute('aria-valuenow','89')
 await expect(page.getByRole('region',{name:'Lesson recap'})).toContainText('8 of 9 lessons marked complete')
 const pack=await download(page,/Download module pack/)
 const contents=filesInZip(pack.bytes)
 expect([...contents.keys()]).toEqual(['READ-ME.txt',...Array.from({length:9},(_,i)=>'p-l'+(i+1)+'.md')])
 expect(contents.get('p-l9.md')).toContain('What you’ve learned')
 expect(writes).toHaveLength(0)
 await readable(page,hero.getByRole('heading',{name:'Parents & Caregivers'}))
 await readable(page,page.getByRole('region',{name:'Module resources'}).getByRole('button',{name:/Download module pack/}))
 await page.getByRole('button',{name:/Complete Module/}).click()
 await expect(page).toHaveURL(/\/course-complete\?track=parents/)
 expect(writes[0]).toMatchObject({lesson_id:'p-l9',module_id:'parents',completed:true})
})
test('No signed-out learner download controls are rendered',async({page})=>{
 for(const path of ['/parents','/dashboard?lesson=m1-l1#course']){
  await page.goto(path)
  await expect(page).toHaveURL(/\/login(?:[/?#]|$)/,{timeout:15000})
  await expect(page.getByRole('region',{name:'Module resources'})).toHaveCount(0)
 }
})

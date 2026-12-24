import test from 'node:test'
import assert from 'node:assert/strict'
import { createProvisionProfileHandler, provisionLearnerProfile } from '../../lib/profile-provision.mjs'
import { ensureLearnerProfile } from '../../lib/profile-provision-client.mjs'

const NOW = Date.parse('2026-12-24T00:00:00Z')
const CREATED = '2026-12-20T00:00:00Z'
const EXPIRY = '2027-01-19T00:00:00.000Z'
const user = {
  id:'synthetic-id', email:'fixture@example.invalid', created_at:CREATED,
  user_metadata:{full_name:'Fixture Learner',selected_tier:'pro',is_admin:true},
}
const clone = value => JSON.parse(JSON.stringify(value))
class DB {
  constructor(rows = [], intercept) {
    this.rows=clone(rows);this.intercept=intercept;this.inserts=0;this.lookups=[]
    this.auth={getUser:async token=> token==='valid-synthetic-token'
      ? {data:{user:clone(user)},error:null} : {data:{user:null},error:{code:'bad-token'}}}
  }
  from(table) {
    assert.equal(table,'users_profile')
    const db=this
    const q={action:'read', filters:[], shape:'array'}
    const api={
      select(){return api},
      eq(key,value){q.filters.push([key,value]);return api},
      insert(values){q.action='insert';q.values=values;return api},
      single(){q.shape='single';return api},
      maybeSingle(){q.shape='maybeSingle';return api},
      then(resolve,reject){
        return Promise.resolve().then(()=>{
          const override=db.intercept?.(q,db)
          if(override)return override
          if(q.action==='read'){
            db.lookups.push(q.filters)
            // The endpoint never looks up anybody else's profile via email.
            assert.deepEqual(q.filters,[['id',user.id]])
            const rows=db.rows.filter(row=>q.filters.every(([k,v])=>row[k]===v))
            return {data:clone(rows[0]||null),error:null}
          }
          assert.equal(q.action,'insert')
          if(db.rows.some(row=>row.id===q.values.id||row.email===q.values.email))
            return {data:null,error:{code:'23505'}}
          const row={...clone(q.values),created_at:new Date(NOW).toISOString()}
          db.rows.push(row);db.inserts++
          return {data:clone(row),error:null}
        }).then(resolve,reject)
      },
    }
    return api
  }
}
function mockResponse() {
  const response={headers:{},code:0,body:null}
  response.setHeader=(k,v)=>{response.headers[k]=v}
  response.status=code=>{response.code=code;return response}
  response.json=body=>{response.body=body;return response}
  return response
}
const handlerFor=db=>createProvisionProfileHandler({getClient:()=>db,now:()=>NOW,log:null})
const req=(overrides={})=>({method:'POST',headers:{authorization:'Bearer valid-synthetic-token'},...overrides})

test('new verified account receives fixed complimentary tier and account-anchored 30-day deadline',async()=>{
  const db=new DB()
  const result=await provisionLearnerProfile(db,user,NOW)
  assert.equal(result.created,true)
  assert.equal(result.profile.selected_tier,'journey')
  assert.equal(result.profile.user_type,'journey')
  assert.equal(result.profile.journey_expires_at,EXPIRY)
  assert.equal(result.profile.is_admin,false)
  assert.equal(result.profile.stripe_customer_id,null)
  assert.equal(result.profile.full_name,'Fixture Learner')
  assert.equal(db.inserts,1)
})
test('repeat calls and delayed calls cannot extend the already-persisted trial',async()=>{
  const db=new DB()
  const first=await provisionLearnerProfile(db,user,NOW)
  const later=await provisionLearnerProfile(db,user,NOW+7*86400000)
  assert.equal(later.created,false)
  assert.deepEqual(later.profile,first.profile)
  assert.equal(db.inserts,1)
})
test('aged profileless account receives no new trial or extended expiry',async()=>{
  const db=new DB()
  const result=await provisionLearnerProfile(db,{...user,created_at:'2026-10-01T00:00:00Z'},NOW)
  assert.equal(result.profile.selected_tier,'parents')
  assert.equal(result.profile.journey_expires_at,'2026-10-31T00:00:00.000Z')
})
test('existing paid, expired and free profiles remain byte-for-byte unchanged',async()=>{
  for(const tier of ['pro','journey','parents','free']){
    const existing={id:user.id,email:'original@example.invalid',full_name:'Original Name',selected_tier:tier,
      user_type:tier,is_admin:true,journey_expires_at:'2026-01-01T00:00:00.000Z',stripe_customer_id:'existing-ref'}
    const db=new DB([existing])
    const found=await provisionLearnerProfile(db,user,NOW)
    assert.deepEqual(found.profile,existing);assert.deepEqual(db.rows,[existing]);assert.equal(db.inserts,0)
  }
})
test('different identity holding the same email remains untouched; generic conflict has no record details',async()=>{
  const orphan={id:'different-synthetic-id',email:user.email,full_name:'Existing',selected_tier:'pro'}
  const db=new DB([orphan])
  const response=mockResponse(); await handlerFor(db)(req(),response)
  assert.equal(response.code,409)
  assert.deepEqual(db.rows,[orphan])
  assert.deepEqual(response.body,{error:'Account profile needs support review.'})
  assert.equal(db.inserts,0)
})
test('a concurrent insert collision returns exact winning row and never overwrites it',async()=>{
  let once=false
  const winner={id:user.id,email:user.email,selected_tier:'pro',journey_expires_at:null}
  const db=new DB([], (q,d)=>{
    if(q.action==='insert'&&!once){once=true;d.rows.push(clone(winner));return {data:null,error:{code:'23505'}}}
  })
  const result=await provisionLearnerProfile(db,user,NOW)
  assert.equal(result.created,false);assert.deepEqual(result.profile,winner);assert.deepEqual(db.rows,[winner])
})
test('failed lookup or failed insert is never reported as granted access',async()=>{
  for(const action of ['read','insert']){
    const db=new DB([],q=>q.action===action?{data:null,error:{code:'fixture-storage-failure'}}:null)
    const response=mockResponse();await handlerFor(db)(req(),response)
    assert.equal(response.code,500);assert.equal(response.body.profile,undefined);assert.equal(db.rows.length,0)
  }
})
test('missing authoritative signup timestamp or email fails closed',async()=>{
  for(const invalid of [{created_at:null},{created_at:'invalid'},{created_at:'2027-01-01T00:00:00Z'},{email:null}]){
    const db=new DB()
    await assert.rejects(provisionLearnerProfile(db,{...user,...invalid},NOW))
    assert.equal(db.rows.length,0)
  }
})
test('handler rejects wrong method/missing/bad bearer before profile access',async()=>{
  for(const [request,code] of [[req({method:'GET'}),405],[req({headers:{}}),401],
    [req({headers:{authorization:'Bearer forged-synthetic-token'}}),401]]){
    const db=new DB(),response=mockResponse()
    await handlerFor(db)(request,response)
    assert.equal(response.code,code);assert.equal(db.rows.length,0);assert.equal(db.lookups.length,0)
    assert.equal(response.headers['Cache-Control'],'no-store')
  }
})
test('request body cannot choose another identity, paid tier, admin role, email, or expiry',async()=>{
  const db=new DB(),response=mockResponse()
  const request=req({body:{id:'another-user',email:'another@example.invalid',selected_tier:'pro',
    user_type:'enterprise',is_admin:true,journey_expires_at:'2099-01-01T00:00:00Z'}})
  await handlerFor(db)(request,response)
  assert.equal(response.code,201);assert.equal(response.body.profile.id,user.id)
  assert.equal(response.body.profile.email,user.email);assert.equal(response.body.profile.selected_tier,'journey')
  assert.equal(response.body.profile.is_admin,false);assert.equal(response.body.profile.journey_expires_at,EXPIRY)
  const retry=mockResponse();await handlerFor(db)(request,retry)
  assert.equal(retry.code,200);assert.deepEqual(retry.body,response.body);assert.equal(db.inserts,1)
})
test('missing configured service client is an explicit 503, no optimistic profile',async()=>{
  const handler=createProvisionProfileHandler({getClient:()=>null,now:()=>NOW,log:null})
  const response=mockResponse();await handler(req(),response)
  assert.equal(response.code,503);assert.equal(response.body.profile,undefined)
})
test('browser wrapper sends bearer only and rejects cross-ID or failed responses',async()=>{
  const session={access_token:'synthetic',user:{id:user.id}}
  const own={id:user.id,selected_tier:'journey'}
  const actual=await ensureLearnerProfile(session,user.id,async (path,options)=>{
    assert.equal(path,'/api/auth/provision-profile');assert.equal(options.method,'POST')
    assert.equal(options.headers.Authorization,'Bearer synthetic')
    assert.equal(options.body,undefined)
    return {ok:true,json:async()=>({profile:own})}
  })
  assert.deepEqual(actual,own)
  await assert.rejects(ensureLearnerProfile(session,'different-synthetic-id',async()=>assert.fail('must not fetch')))
  await assert.rejects(ensureLearnerProfile(session,user.id,async()=>({ok:true,json:async()=>({profile:{id:'different-synthetic-id'}})})))
  await assert.rejects(ensureLearnerProfile(session,user.id,async()=>({ok:false,status:409})),/support review/)
})

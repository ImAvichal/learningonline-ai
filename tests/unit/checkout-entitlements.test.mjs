import test from 'node:test'
import { billingRegion, checkoutMethods, resolveBillingQuote, regionalBillingReview } from '../../lib/commercial-region.mjs'
import assert from 'node:assert/strict'
import { describeCheckout, fulfilCheckout, reconcileCancelledLegacySubscription, reconcileActiveLegacySubscription } from '../../lib/checkout-entitlements.mjs'
import { highestCompletedTier } from '../../lib/entitlement-tiers.mjs'

const clone = value => JSON.parse(JSON.stringify(value))
const USER = 'synthetic-user'
const profile = (overrides = {}) => ({
  id: USER, selected_tier: 'journey', user_type: 'journey',
  stripe_customer_id: null, journey_expires_at: '2027-01-01T00:00:00Z',
  journey_reminder_sent_at: null, ...overrides,
})
const purchase = (overrides = {}) => ({
  id: 'existing', user_id: USER, tier: 'journey',
  amount: 14900, currency: 'aud', stripe_session_id: 'cs_synthetic_journey',
  stripe_subscription_id: null, payment_status: 'completed', ...overrides,
})
const session = (overrides = {}) => ({
  id: 'cs_synthetic_journey', status: 'complete', mode: 'payment',
  payment_status: 'paid', amount_total: 14900, currency: 'aud', customer: 'synthetic-customer',
  client_reference_id: USER, metadata: { userId: USER, tierId: 'journey', region:'AU' },
  ...overrides,
})
class MockDB {
  constructor({ profiles = [profile()], purchases = [], intercept } = {}) {
    this.tables = { users_profile: clone(profiles), purchases: clone(purchases) }
    this.intercept = intercept
    this.updates = 0
    this.inserts = 0
  }
  from(table) {
    const db = this
    const query = { table, action:'read', filters:[], values:null, max:Infinity, shape:'array' }
    const api = {
      select() { return api },
      eq(key, value) { query.filters.push(row => row[key] === value); return api },
      is(key, value) { query.filters.push(row => (row[key] ?? null) === value); return api },
      in(key, values) { query.filters.push(row => values.includes(row[key])); return api },
      limit(n) { query.max=n; return api },
      insert(values) { query.action='insert'; query.values=values; return api },
      update(values) { query.action='update'; query.values=values; return api },
      single() { query.shape='single'; return api },
      maybeSingle() { query.shape='maybeSingle'; return api },
      then(resolve, reject) {
        return Promise.resolve().then(() => {
          const injected = db.intercept?.(query, db)
          if (injected) return injected
          const rows = db.tables[table]
          let matching = rows.filter(r => query.filters.every(f => f(r))).slice(0,query.max)
          if (query.action === 'insert') {
            const v = query.values
            assert.equal(table, 'purchases')
            assert.ok(!Object.hasOwn(v, 'stripe_customer_id'))
            if (rows.some(row => row.stripe_session_id === v.stripe_session_id)) return {data:null,error:{code:'23505'}}
            const inserted = { id: 'inserted-' + db.inserts++, ...clone(v) }
            rows.push(inserted); matching=[inserted]
          } else if (query.action === 'update') {
            db.updates += matching.length
            for (const row of matching) Object.assign(row, clone(query.values))
          }
          if (query.shape === 'single' && matching.length !== 1 || query.shape === 'maybeSingle' && matching.length > 1)
            return {data:null,error:{code:'cardinality'}}
          return {data:clone(query.shape === 'array' ? matching : matching[0] ?? null),error:null}
        }).then(resolve, reject)
      },
    }
    return api
  }
}
test('valid paid session, zero-cost completed order and migrated tiers', () => {
  assert.equal(describeCheckout(session()).tierId, 'journey')
  assert.equal(describeCheckout(session({payment_status:'no_payment_required',amount_total:0})).amount,0)
  assert.equal(describeCheckout(session({metadata:{userId:USER,tierId:'enterprise'}})).tierId,'pro')
  assert.equal(describeCheckout(session({mode:'subscription',subscription:'sub_synthetic',payment_status:'no_payment_required',amount_total:0})).subscriptionId,'sub_synthetic')
})
test('unpaid, unfinished, invalid amount/tier, and mismatched account are rejected', () => {
  for (const invalid of [
    {payment_status:'unpaid'}, {payment_status:'no_payment_required'}, {status:'open'},
    {mode:'setup'}, {mode:'subscription'}, {amount_total:-1}, {amount_total:null},
    {currency:null}, {client_reference_id:'different-account'},
    {metadata:{userId:USER,tierId:'parents'}}, {metadata:{userId:USER,tierId:'__proto__'}},
  ]) assert.throws(() => describeCheckout(session(invalid)))
})
test('first verified order records all actual schema fields and clears complimentary expiry', async () => {
  const db = new MockDB()
  const result = await fulfilCheckout(db,describeCheckout(session()))
  assert.equal(result.didCreateNew,true); assert.equal(result.activeTier,'journey')
  assert.equal(db.tables.purchases.length,1)
  const row=db.tables.purchases[0]
  assert.equal(row.currency,'aud'); assert.equal(row.region,'AU'); assert.equal(row.billing_interval,'monthly')
  assert.equal(row.stripe_session_id,'cs_synthetic_journey')
  assert.equal(db.tables.users_profile[0].journey_expires_at,null)
  assert.equal(db.tables.users_profile[0].stripe_customer_id,'synthetic-customer')
})
test('replayed session is idempotent; repeated callbacks do not duplicate purchases', async () => {
  const db = new MockDB()
  const details=describeCheckout(session())
  await fulfilCheckout(db,details)
  assert.equal((await fulfilCheckout(db,details)).didCreateNew,false)
  assert.equal(db.tables.purchases.length,1)
})
test('concurrent webhook insert conflict recovers the existing unique session', async () => {
  const db = new MockDB({intercept:(query,db) => {
    if (query.action==='insert' && db.tables.purchases.length===0) {
      db.tables.purchases.push(purchase())
      return {data:null,error:{code:'23505'}}
    }
  }})
  assert.equal((await fulfilCheckout(db,describeCheckout(session()))).didCreateNew,false)
  assert.equal(db.tables.purchases.length,1)
  assert.equal(db.tables.users_profile[0].journey_expires_at,null)
})
test('older Journey checkout, including late first recording, cannot regress existing Pro', async () => {
  for (const purchases of [[],[purchase()]]) {
    const db = new MockDB({purchases,profiles:[profile({selected_tier:'pro',user_type:'pro',journey_expires_at:null,stripe_customer_id:'pro-customer'})]})
    const result=await fulfilCheckout(db,describeCheckout(session()))
    assert.equal(result.activeTier,'pro')
    assert.equal(db.tables.users_profile[0].selected_tier,'pro')
    assert.equal(db.tables.users_profile[0].stripe_customer_id,'pro-customer')
  }
})
test('completed Pro order reconciles a stale Journey profile without copying old customer reference', async () => {
  const db=new MockDB({purchases:[purchase({id:'pro-order',tier:'enterprise',stripe_session_id:'cs_pro',amount:29900})]})
  const result=await fulfilCheckout(db,describeCheckout(session()))
  assert.equal(result.activeTier,'pro')
  assert.equal(db.tables.users_profile[0].selected_tier,'pro')
  assert.equal(db.tables.users_profile[0].stripe_customer_id,null)
})
test('conditional profile update loses safely to concurrent Pro grant', async () => {
  let changed=false
  const db=new MockDB({intercept:(q,d) => {
    if (!changed && q.table==='users_profile' && q.action==='update') {
      changed=true
      Object.assign(d.tables.users_profile[0],{selected_tier:'pro',user_type:'pro',journey_expires_at:null,stripe_customer_id:'new-customer'})
    }
  }})
  assert.equal((await fulfilCheckout(db,describeCheckout(session()))).activeTier,'pro')
  assert.equal(db.tables.users_profile[0].stripe_customer_id,'new-customer')
})
test('database read, insert and profile update errors fail closed rather than report success', async () => {
  for(const match of [
    q=>q.table==='purchases'&&q.action==='read',
    q=>q.table==='purchases'&&q.action==='insert',
    q=>q.table==='users_profile'&&q.action==='read',
    q=>q.table==='users_profile'&&q.action==='update',
  ]) {
    const db=new MockDB({intercept:q=>match(q)?{data:null,error:{code:'mock-failure'}}:null})
    await assert.rejects(fulfilCheckout(db,describeCheckout(session())), /failed/)
  }
})
test('retry repairs profile after earlier durable purchase but failed update', async () => {
  const db=new MockDB({intercept:q=>q.table==='users_profile'&&q.action==='update'?{data:null,error:{code:'mock-failure'}}:null})
  await assert.rejects(fulfilCheckout(db,describeCheckout(session())))
  assert.equal(db.tables.purchases.length,1)
  db.intercept=null
  assert.equal((await fulfilCheckout(db,describeCheckout(session()))).didCreateNew,false)
  assert.equal(db.tables.purchases.length,1)
  assert.equal(db.tables.users_profile[0].journey_expires_at,null)
})
test('existing mismatched, refunded, cancelled, or failed purchase cannot be reconfirmed', async () => {
  for (const row of [
    purchase({user_id:'other'}),purchase({tier:'pro'}), purchase({payment_status:'refunded'}),
    purchase({payment_status:'cancelled'}),purchase({payment_status:'failed'}),
  ]) {
    const db=new MockDB({purchases:[row]})
    await assert.rejects(fulfilCheckout(db,describeCheckout(session())))
    assert.equal(db.updates,0)
  }
})
test('legacy pending order can transition exactly once to verified completion', async () => {
  const db=new MockDB({purchases:[purchase({payment_status:'pending'})]})
  assert.equal((await fulfilCheckout(db,describeCheckout(session()))).didCreateNew,true)
  assert.equal((await fulfilCheckout(db,describeCheckout(session()))).didCreateNew,false)
  assert.equal(db.tables.purchases.length,1)
})
test('highest completed tier, not latest arrival, controls client reconciliation', () => {
  assert.equal(highestCompletedTier('journey',[purchase({tier:'enterprise'}),purchase()]),'pro')
  assert.equal(highestCompletedTier('pro',[purchase()]),'pro')
  assert.equal(highestCompletedTier('parents',[purchase({tier:'pro',payment_status:'refunded'})]),'parents')
  assert.equal(highestCompletedTier('enterprise',[]),'pro')
  assert.equal(highestCompletedTier('journey',[]),'journey')
})
test('legacy paid cancellation leaves historical paid entitlement intact', async () => {
  const db=new MockDB({profiles:[profile({stripe_customer_id:'legacy'})],purchases:[purchase({stripe_subscription_id:'sub_old'})]})
  assert.equal(await reconcileCancelledLegacySubscription(db,{id:'sub_old',customer:'legacy'}),false)
  assert.equal(db.tables.purchases[0].payment_status,'completed')
  assert.equal(db.tables.users_profile[0].selected_tier,'journey')
})
test('legacy trial cancellation cannot revoke a different Pro entitlement', async () => {
  const db=new MockDB({profiles:[profile({selected_tier:'pro',user_type:'pro',stripe_customer_id:'legacy'})],purchases:[purchase({stripe_subscription_id:'sub_old',amount:0}),purchase({id:'pro',stripe_session_id:'cs_pro',tier:'pro'})]})
  assert.equal(await reconcileCancelledLegacySubscription(db,{id:'sub_old',customer:'legacy'}),false)
  assert.equal(db.tables.users_profile[0].selected_tier,'pro')
  assert.equal(db.tables.purchases[0].payment_status,'cancelled')
})
test('identified legacy unpaid trial can be cancelled without touching other records', async () => {
  const db=new MockDB({profiles:[profile({stripe_customer_id:'legacy'})],purchases:[purchase({stripe_subscription_id:'sub_old',amount:0})]})
  assert.equal(await reconcileCancelledLegacySubscription(db,{id:'sub_old',customer:'legacy'}),true)
  assert.equal(db.tables.users_profile[0].selected_tier,'parents')
  assert.equal(db.tables.purchases[0].payment_status,'cancelled')
})
test('legacy activation restores highest completed tier by account, not missing purchase customer field', async () => {
  const db=new MockDB({profiles:[profile({selected_tier:null,user_type:null,stripe_customer_id:'legacy'})],purchases:[purchase({stripe_subscription_id:'sub_old'}),purchase({id:'pro',stripe_session_id:'cs_pro',tier:'pro'})]})
  assert.equal(await reconcileActiveLegacySubscription(db,{id:'sub_old',customer:'legacy',status:'active'}),true)
  assert.equal(db.tables.users_profile[0].selected_tier,'pro')
})

for (const [region,currency,amount] of [['IN','inr',49900],['PH','php',33000]]) {
  test(region + ' Professionals preserves local total, currency and one-time access on replay', async () => {
    const db = new MockDB()
    const paid = describeCheckout(session({
      id: 'cs_test_regional_' + region, currency, amount_total: amount,
      metadata: {userId: USER, tierId: 'pro', region, interval: 'one_time'}
    }))
    assert.equal((await fulfilCheckout(db, paid)).didCreateNew, true)
    assert.equal((await fulfilCheckout(db, paid)).didCreateNew, false)
    assert.equal(db.tables.purchases.length, 1)
    const row = db.tables.purchases[0]
    assert.deepEqual([row.tier,row.region,row.currency,row.amount,row.billing_interval,row.payment_status],
      ['pro',region,currency,amount,'one_time','completed'])
    assert.equal('stripe_customer_id' in row, false)
    assert.equal(db.tables.users_profile[0].selected_tier, 'pro')
    assert.equal(db.tables.users_profile[0].journey_expires_at, null)
  })
}

test('India one-time checkout offers UPI with a card fallback at the server price', () => {
  const {region} = billingRegion({'x-vercel-ip-country':'in'})
  for (const amount of [3036, 39900, 49900, 10000000]) {
    assert.deepEqual(checkoutMethods(region,'inr',amount), ['card','upi'])
  }
})
test('other regions, mismatched currencies and unsupported amounts never offer UPI', () => {
  for (const [country, currency] of [['PH','php'],['AU','aud'],['US','usd'],['ZZ','inr'],['PH','inr'],['IN','php']]) {
    const {region} = billingRegion({'x-vercel-ip-country':country})
    assert.deepEqual(checkoutMethods(region,currency,49900), ['card'])
  }
  for (const amount of [0,3035,10000001,NaN,10000.5]) {
    assert.deepEqual(checkoutMethods('IN','inr',amount), ['card'])
  }
})
test('expired and unapproved UPI checkouts do not grant access', () => {
  for (const status of ['open','expired','complete']) {
    assert.throws(()=>describeCheckout(session({status,payment_status:'unpaid',currency:'inr',
      payment_method_types:['card','upi'],amount_total:49900,metadata:{userId:USER,region:'IN',tierId:'pro'}})))
  }
})


test('geolocation returns no fabricated Australian market for Singapore or unavailable headers', () => {
  assert.deepEqual(billingRegion({'x-vercel-ip-country':'SG'}),{country:'SG',region:null})
  for (const headers of [{}, {'x-country-code':'IN'}, {'x-vercel-ip-country':''}, {'x-vercel-ip-country':['PH']}, {'x-vercel-ip-country':'bad'}]) {
    assert.deepEqual(billingRegion(headers),{country:null,region:null})
    assert.ok(resolveBillingQuote(headers).error)
  }
  for (const region of ['AU','US','IN','PH']) {
    assert.equal(resolveBillingQuote({'x-vercel-ip-country':region}).region,region)
  }
})

test('declared country corrects a Singapore VPN mismatch but invalid or unconfirmed choices fail', () => {
  const headers = {'x-vercel-ip-country':'SG'}
  for (const region of ['IN','PH','AU','US']) {
    assert.equal(resolveBillingQuote(headers,{billingChoice:region,confirmBillingCountry:true}).region,region)
    assert.ok(resolveBillingQuote(headers,{billingChoice:region}).error)
  }
  for (const invalid of ['SG','__proto__','in',{},[],'']) {
    assert.ok(resolveBillingQuote(headers,{billingChoice:invalid,confirmBillingCountry:true}).error)
  }
  assert.equal(resolveBillingQuote(headers,{billingChoice:'OTHER',confirmBillingCountry:true}).region,'AU')
  assert.ok(resolveBillingQuote(headers,{region:'PH',displayedCurrency:'PHP'}).error)
  assert.equal(resolveBillingQuote({'x-vercel-ip-country':'AU'},{region:'PH'}).region,'AU')
})

test('Stripe billing address review flags mismatches without affecting historical orders', () => {
  const session=(choice,country)=>({metadata:{billingChoice:choice},customer_details:{address:{country}}})
  assert.equal(regionalBillingReview(session('PH','PH')),null)
  assert.equal(regionalBillingReview(session('IN','PH')),'billing_country_mismatch')
  assert.equal(regionalBillingReview(session('PH',undefined)),'missing_billing_country')
  assert.equal(regionalBillingReview(session('OTHER','SG')),null)
  assert.equal(regionalBillingReview(session('OTHER','IN')),'billing_country_mismatch')
  assert.equal(regionalBillingReview({metadata:{region:'PH'}}),null)
})

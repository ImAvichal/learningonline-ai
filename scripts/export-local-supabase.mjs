import { readFileSync, appendFileSync } from 'node:fs'

const status = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const expected = 'http://127.0.0.1:54321'
if (status.API_URL !== expected) throw new Error('RELEASE BLOCKED: expected the exact local loopback Supabase endpoint')
for (const [env, key] of [['NEXT_PUBLIC_SUPABASE_ANON_KEY','ANON_KEY'],['SUPABASE_SERVICE_ROLE_KEY','SERVICE_ROLE_KEY']]) {
  const value = status[key]
  if (typeof value !== 'string' || !value || /[\r\n]/.test(value)) throw new Error('RELEASE BLOCKED: missing local key ' + key)
  // Only runner-local credentials emitted by the pinned CLI; never print them.
  console.log('::add-mask::' + value)
  appendFileSync(process.env.GITHUB_ENV, env + '=' + value + '\n')
}
appendFileSync(process.env.GITHUB_ENV, 'NEXT_PUBLIC_SUPABASE_URL=' + expected + '\nE2E_LOCAL_STACK=yes\n')

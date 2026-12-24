// Safe browser wrapper: no client-supplied tier, expiry, name or email.
export async function ensureLearnerProfile(session, expectedUserId, fetcher = fetch) {
  if (!session?.access_token || !expectedUserId || session.user?.id !== expectedUserId)
    throw new Error('Please sign in again to complete account setup.')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)
  let response
  try {
    response = await fetcher('/api/auth/provision-profile', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + session.access_token },
      cache: 'no-store', signal: controller.signal,
    })
  } catch {
    throw new Error('Account profile could not be set up. Please retry or contact support.')
  } finally {
    clearTimeout(timer)
  }
  if (!response.ok) {
    if (response.status === 409) throw new Error('Account profile needs support review.')
    if (response.status === 401) throw new Error('Please sign in again to complete account setup.')
    throw new Error('Account profile could not be set up. Please retry or contact support.')
  }
  const data = await response.json()
  if (!data?.profile || data.profile.id !== expectedUserId)
    throw new Error('Account profile could not be confirmed.')
  return data.profile
}

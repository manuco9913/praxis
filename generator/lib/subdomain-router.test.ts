import { describe, it, expect, vi } from 'vitest'
import { routeSubdomain } from './subdomain-router'
import type { SupabaseClient } from '@supabase/supabase-js'

function makeSupabase(clientResult: unknown, siteResult?: unknown): SupabaseClient {
  let callCount = 0
  const mockSingle = vi.fn().mockImplementation(() => {
    callCount++
    if (callCount === 1) return Promise.resolve({ data: clientResult, error: null })
    return Promise.resolve({ data: siteResult ?? null, error: null })
  })

  const chain = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: mockSingle,
  }

  return { from: vi.fn().mockReturnValue(chain) } as unknown as SupabaseClient
}

describe('routeSubdomain', () => {
  it('returns active with html for an active client', async () => {
    const supabase = makeSupabase(
      { id: 'client-1', status: 'active' },
      { html: '<html>hello</html>' }
    )
    const result = await routeSubdomain(supabase, 'acme')
    expect(result).toEqual({ type: 'active', html: '<html>hello</html>' })
  })

  it('returns suspended for a suspended client', async () => {
    const supabase = makeSupabase({ id: 'client-1', status: 'suspended' })
    const result = await routeSubdomain(supabase, 'acme')
    expect(result).toEqual({ type: 'suspended' })
  })

  it('returns not_found for a cancelled client', async () => {
    const supabase = makeSupabase({ id: 'client-1', status: 'cancelled' })
    const result = await routeSubdomain(supabase, 'acme')
    expect(result).toEqual({ type: 'not_found' })
  })

  it('returns not_found for an unknown subdomain', async () => {
    const supabase = makeSupabase(null)
    const result = await routeSubdomain(supabase, 'unknown')
    expect(result).toEqual({ type: 'not_found' })
  })

  it('returns not_found when active client has no site yet', async () => {
    const supabase = makeSupabase({ id: 'client-1', status: 'active' }, null)
    const result = await routeSubdomain(supabase, 'acme')
    expect(result).toEqual({ type: 'not_found' })
  })

  it('queries clients table with the given subdomain', async () => {
    const supabase = makeSupabase(null)
    await routeSubdomain(supabase, 'mysite')
    const fromMock = supabase.from as ReturnType<typeof vi.fn>
    expect(fromMock).toHaveBeenCalledWith('clients')
  })

  it('queries sites table using the client id', async () => {
    const supabase = makeSupabase(
      { id: 'the-client-id', status: 'active' },
      { html: '<h1>hi</h1>' }
    )
    await routeSubdomain(supabase, 'foo')
    const chain = (supabase.from as ReturnType<typeof vi.fn>).mock.results[1].value
    expect(chain.eq).toHaveBeenCalledWith('client_id', 'the-client-id')
  })
})

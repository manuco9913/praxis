import type { SupabaseClient } from '@supabase/supabase-js'

export type RouterResult =
  | { type: 'active'; html: string }
  | { type: 'suspended' }
  | { type: 'not_found' }

export async function routeSubdomain(
  supabase: SupabaseClient,
  subdomain: string
): Promise<RouterResult> {
  const { data: client } = await supabase
    .from('clients')
    .select('id, status')
    .eq('subdomain', subdomain)
    .single()

  if (!client) return { type: 'not_found' }

  if (client.status === 'suspended') return { type: 'suspended' }
  if (client.status === 'cancelled') return { type: 'not_found' }

  const { data: site } = await supabase
    .from('sites')
    .select('html')
    .eq('client_id', client.id)
    .single()

  if (!site) return { type: 'not_found' }

  return { type: 'active', html: site.html }
}

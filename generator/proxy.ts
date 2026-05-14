import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { routeSubdomain } from '@/lib/subdomain-router'

function getSubdomain(request: NextRequest): string | null {
  const host = request.headers.get('host') ?? ''
  const withoutPort = host.split(':')[0]
  const parts = withoutPort.split('.')
  // Need at least: subdomain.domain.tld (3 parts)
  if (parts.length < 3) return null
  const sub = parts[0]
  if (sub === 'www') return null
  return sub
}

export async function proxy(request: NextRequest) {
  const subdomain = getSubdomain(request)
  if (!subdomain) return NextResponse.next()

  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const result = await routeSubdomain(supabase, subdomain)

  if (result.type === 'not_found') {
    return new Response('Not Found', { status: 404 })
  }

  if (result.type === 'suspended') {
    return new Response('Service Unavailable', { status: 503 })
  }

  // Strip widget placeholder before serving HTML to public visitors
  const html = result.html.replace(/<!-- PRAXIS_WIDGET -->/g, '')
  return new Response(html, {
    headers: { 'content-type': 'text/html; charset=utf-8' },
  })
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}

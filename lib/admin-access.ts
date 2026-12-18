import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'

// Configure a strong secret server-side; no default password or public environment variable.
export function requireAdmin(request: Request) {
  const secret = process.env.ADMIN_ACCESS_TOKEN
  if (!secret) return NextResponse.json({ error: 'Admin access is not configured. Set ADMIN_ACCESS_TOKEN on the server.' }, { status: 503 })
  const supplied = request.headers.get('x-admin-token') || ''
  const expected = Buffer.from(secret)
  const actual = Buffer.from(supplied)
  if (actual.length !== expected.length || !timingSafeEqual(expected, actual)) {
    return NextResponse.json({ error: 'Admin access token required' }, { status: 401 })
  }
  return null
}

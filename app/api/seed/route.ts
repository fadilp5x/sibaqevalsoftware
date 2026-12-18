import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin-access'
import { runSeed } from '@/lib/seed'

export async function POST(request: Request) {
  const denied = requireAdmin(request)
  if (denied) return denied
  const result = await runSeed()
  return NextResponse.json(result)
}

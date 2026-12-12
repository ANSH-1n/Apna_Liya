import { timingSafeEqual } from 'crypto'
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getBlogsCollection } from '@/lib/mongodb'

export const runtime = 'nodejs'
export const maxDuration = 30

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  const authorization = request.headers.get('authorization') ?? ''
  const expected = secret ? `Bearer ${secret}` : ''
  const suppliedBuffer = Buffer.from(authorization)
  const expectedBuffer = Buffer.from(expected)
  if (!secret || suppliedBuffer.length !== expectedBuffer.length || !timingSafeEqual(suppliedBuffer, expectedBuffer)) {
    return NextResponse.json({ ok: false }, { status: 401, headers: { 'Cache-Control': 'no-store' } })
  }

  try {
    const now = new Date()
    const result = await (await getBlogsCollection()).updateMany(
      { status: 'Scheduled', scheduledAt: { $lte: now } },
      [{ $set: { status: 'Published', publishedAt: '$scheduledAt', scheduledAt: null, updatedAt: now } }],
    )
    if (result.modifiedCount > 0) {
      revalidatePath('/blog')
      revalidatePath('/sitemap.xml')
    }
    return NextResponse.json({ ok: true, published: result.modifiedCount }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('Scheduled blog publishing failed', error)
    return NextResponse.json({ ok: false, message: 'Scheduled publishing failed' }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
  }
}

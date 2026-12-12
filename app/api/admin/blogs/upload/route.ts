import { createHash } from 'crypto'
import { NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'

export const runtime = 'nodejs'
export const maxDuration = 30
const maxFileBytes = 4 * 1024 * 1024
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])

function matchesImageType(bytes: Uint8Array, type: string) {
  if (type === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (type === 'image/png') return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
  if (type === 'image/webp') return String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  if (type === 'image/avif') return String.fromCharCode(...bytes.slice(4, 12)).includes('ftypavif') || String.fromCharCode(...bytes.slice(4, 12)).includes('ftypavis')
  return false
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return json({ ok: false, message: 'Unauthorized' }, 401)

  const cloudName = process.env.cloudinary_cloud_name ?? process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.cloudinary_api_key ?? process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.cloudinary_api_secret ?? process.env.CLOUDINARY_API_SECRET
  if (!cloudName || !apiKey || !apiSecret) {
    return json({ ok: false, message: 'Image upload is not configured. Add Cloudinary credentials to the server environment.' }, 503)
  }

  try {
    const form = await request.formData()
    const file = form.get('file')
    if (!(file instanceof File)) return json({ ok: false, message: 'Choose an image to upload' }, 400)
    if (!allowedTypes.has(file.type)) return json({ ok: false, message: 'Use a JPG, PNG, WebP, or AVIF image' }, 415)
    if (file.size > maxFileBytes) return json({ ok: false, message: 'Image must be 4 MB or smaller' }, 413)
    const fileBytes = new Uint8Array(await file.arrayBuffer())
    if (!matchesImageType(fileBytes, file.type)) return json({ ok: false, message: 'The file contents do not match a supported image format' }, 415)

    const timestamp = Math.floor(Date.now() / 1000).toString()
    const folder = 'SniperCoders'
    const signature = createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest('hex')
    const uploadForm = new FormData()
    uploadForm.set('file', new Blob([fileBytes], { type: file.type }), file.name)
    uploadForm.set('api_key', apiKey)
    uploadForm.set('timestamp', timestamp)
    uploadForm.set('folder', folder)
    uploadForm.set('signature', signature)

    const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
      method: 'POST',
      body: uploadForm,
      cache: 'no-store',
    })
    const result = await response.json() as { secure_url?: string; error?: { message?: string } }
    if (!response.ok || !result.secure_url) {
      console.error('Cloudinary upload failed', result.error?.message ?? response.status)
      return json({ ok: false, message: 'Image upload failed. Check the Cloudinary configuration and try again.' }, 502)
    }
    return json({ ok: true, url: result.secure_url })
  } catch (error) {
    console.error('Blog image upload failed', error)
    return json({ ok: false, message: 'Unable to upload image' }, 500)
  }
}

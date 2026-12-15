import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

export const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0)

export function capitaliseName(name: string) {
  if (!name) return name
  return name.charAt(0).toUpperCase() + name.slice(1)
}

// Resize to max 1280px and re-encode as JPEG before upload
export async function compressImage(file: File, max = 1280, quality = 0.75): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((res, rej) =>
    c.toBlob((b) => (b ? res(b) : rej(new Error('Compression failed'))), 'image/jpeg', quality)
  )
}

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const formatDay = (d: string, o: Intl.DateTimeFormatOptions) =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-GB', o)

export const MAX_VIDEO_MB = 50

export async function ownFilePath(name: string) {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) throw new Error('Sign in to change files')
  return `${user.id}/${name}`
}

export const signedUrl = async (path: string) =>
  (await supabase.storage.from('photos').createSignedUrl(path, 3600)).data?.signedUrl ?? null

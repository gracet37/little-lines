import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { compressImage, formatDay, iso, MAX_VIDEO_MB, ownFilePath, signedUrl, supabase, capitaliseName } from '../lib.ts'
import type { Milestone } from '../types.ts'
import { Icon } from '../components/Icon.tsx'
import { Viewer } from '../components/Viewer.tsx'

const eyebrow = { fontSize: 12, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'text.secondary' }
const display = { fontFamily: 'Newsreader, serif', fontWeight: 400, fontSize: 40, lineHeight: 1.1, letterSpacing: '-0.01em' }
const filled = { height: 52, borderRadius: 26, textTransform: 'none', bgcolor: 'text.primary', color: 'background.default' }

export function Milestones({ hh, name }: { hh: string; name: string }) {
  const [items, setItems] = useState<Milestone[]>([])
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(iso(new Date()))
  const [file, setFile] = useState<File | null>(null)
  const [err, setErr] = useState('')
  const [open, setOpen] = useState<Milestone | null>(null)
  const load = () =>
    supabase.from('milestones').select('*').order('achieved_on', { ascending: false })
      .then(({ data }) => setItems((data ?? []) as Milestone[]))
  useEffect(() => { load() }, [])

  const add = async () => {
    if (!title.trim()) return
    setErr('')
    const id = crypto.randomUUID()
    let media_path: string | null = null
    let media_type: 'image' | 'video' | null = null
    if (file) {
      const isVideo = file.type.startsWith('video/')
      if (isVideo && file.size > MAX_VIDEO_MB * 1024 * 1024) return setErr(`Videos must be under ${MAX_VIDEO_MB} MB`)
      const body = isVideo ? file : await compressImage(file)
      const ext = isVideo ? file.name.split('.').pop() || 'mp4' : 'jpg'
      try {
        media_path = await ownFilePath(`milestones/${id}.${ext}`)
      } catch (e) {
        return setErr(e instanceof Error ? e.message : 'Sign in to change files')
      }
      const up = await supabase.storage.from('photos').upload(media_path, body, { contentType: isVideo ? file.type : 'image/jpeg' })
      if (up.error) return setErr(up.error.message)
      media_type = isVideo ? 'video' : 'image'
    }
    const { error } = await supabase.from('milestones')
      .insert({ id, household_id: hh, title: title.trim(), achieved_on: date, media_path, media_type })
    if (error) return setErr(error.message)
    setTitle(''); setFile(null); load()
  }

  return (
    <>
      {/* <Typography sx={eyebrow}>{name || "Our baby's"}</Typography> */}
      <Typography component="h1" sx={display}>{`${capitaliseName(name)}'s Milestones`}</Typography>
      <Stack direction="row" spacing={1.5} sx={{ mt: 3 }}>
        <TextField variant="standard" placeholder="Add a milestone" value={title} onChange={(e) => setTitle(e.target.value)} sx={{ flex: 1, minWidth: 0 }} slotProps={{ htmlInput: { 'aria-label': 'Milestone title' } }} />
        <TextField variant="standard" type="date" value={date} onChange={(e) => setDate(e.target.value)} sx={{ width: 132 }} slotProps={{ htmlInput: { 'aria-label': 'Date' } }} />
      </Stack>
      <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
        <Button component="label" variant="outlined" sx={{ flex: 1, height: 52, borderRadius: 26, textTransform: 'none' }}>
          {file ? 'Attached ✓' : 'Attach'}
          <input type="file" accept="image/*,video/*" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </Button>
        <Button variant="contained" onClick={add} sx={{ flex: 1, ...filled }}>Add milestone</Button>
      </Stack>
      <Typography variant="caption" color="error">{err}</Typography>
      <Stack component="ol" sx={{ listStyle: 'none', m: 0, mt: 3, pl: 3.25, borderLeft: 1, borderColor: 'divider' }}>
        {items.map((m, i) => (
          <Box component="li" key={m.id} sx={{ position: 'relative', pb: 2.75 }}>
            <Box sx={{ position: 'absolute', left: -32, top: 3, width: 11, height: 11, borderRadius: '50%', bgcolor: i === 0 ? 'primary.main' : 'background.default', border: '1px solid', borderColor: i === 0 ? 'primary.main' : 'text.secondary' }} />
            <ButtonBase onClick={() => setOpen(m)} aria-label={`Open ${m.title}`} sx={{ display: 'flex', width: '100%', alignItems: 'flex-start', gap: 1.5, textAlign: 'left' }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={eyebrow}>{formatDay(m.achieved_on, { day: 'numeric', month: 'short', year: 'numeric' })}</Typography>
                <Typography component="h3" sx={{ fontFamily: 'Newsreader, serif', fontSize: 24, lineHeight: 1.2, mt: 0.5 }}>{m.title}</Typography>
                {m.media_type && (
                  <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75, mt: 0.75, color: 'primary.main', fontSize: 12, fontWeight: 500 }}>
                    <Icon n={m.media_type === 'video' ? 'video' : 'photo'} size={16} />{m.media_type === 'video' ? 'Video' : 'Photo'}
                  </Stack>
                )}
              </Box>
              {m.media_type === 'image' && m.media_path && <Thumb path={m.media_path} />}
            </ButtonBase>
          </Box>
        ))}
        {!items.length && <Typography variant="caption" color="text.secondary">No milestones yet.</Typography>}
      </Stack>
      {open && <Viewer m={open} onClose={() => setOpen(null)} onDeleted={() => { setOpen(null); load() }} />}
    </>
  )
}

function Thumb({ path }: { path: string }) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => { signedUrl(path).then(setUrl) }, [path])
  if (!url) return null
  return <Box component="img" src={url} alt="" sx={{ width: 64, height: 64, borderRadius: 1, objectFit: 'cover', flexShrink: 0 }} />
}

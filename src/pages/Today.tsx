import { useEffect, useState } from 'react'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { capitaliseName, compressImage, formatDay, iso, signedUrl, supabase, wordCount } from '../lib.ts'
import { Icon } from '../components/Icon.tsx'

const eyebrow = { fontSize: 12, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'text.secondary' }
const display = { fontFamily: 'Newsreader, serif', fontWeight: 400, fontSize: 40, lineHeight: 1.1, letterSpacing: '-0.01em', mt: 2 }

export function Today({ hh, name }: { hh: string; name: string }) {
  const day = iso(new Date())
  const [body, setBody] = useState('')
  const [slept, setSlept] = useState(false)
  const [path, setPath] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const words = wordCount(body)

  useEffect(() => {
    supabase.from('entries').select('*').eq('day', day).maybeSingle().then(({ data }) => {
      if (!data) return
      setBody(data.body); setSlept(data.slept_through); setPath(data.image_path)
    })
  }, [day])

  useEffect(() => {
    if (file) { const u = URL.createObjectURL(file); setUrl(u); return () => URL.revokeObjectURL(u) }
    if (!path) return setUrl(null)
    signedUrl(path).then(setUrl)
  }, [file, path])

  const save = async () => {
    setStatus('Saving…')
    let image_path = path
    if (file) {
      const blob = await compressImage(file)
      image_path = `${hh}/${day}.jpg`
      const up = await supabase.storage.from('photos').upload(image_path, blob, { upsert: true, contentType: 'image/jpeg' })
      if (up.error) return setStatus(up.error.message)
    }
    const { error } = await supabase.from('entries')
      .upsert({ household_id: hh, day, body, slept_through: slept, image_path }, { onConflict: 'household_id,day' })
    if (error) return setStatus(error.message)
    setPath(image_path); setFile(null); setStatus('Saved')
  }

  return (
    <Stack spacing={0}>
      {/* {name && <Typography sx={eyebrow}>{name}</Typography>} */}
      <Typography sx={eyebrow}>{formatDay(day, { weekday: 'long' })}</Typography>
      <Typography component="h1" sx={display}>{formatDay(day, { day: 'numeric', month: 'long' })}</Typography>
      <TextField
        id="entry"
        label={`Today's entry for ${capitaliseName(name)}`}
        multiline
        minRows={6}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        variant="standard"
        sx={{ mt: 3, '& textarea': { fontFamily: 'Newsreader, serif', fontSize: 18, lineHeight: 1.6 } }}
      />
      <Typography variant="caption" color={words > 500 ? 'error' : 'text.secondary'} sx={{ textAlign: 'right', mt: 0.75 }}>{words} / 500 words</Typography>
      <Button
        component="label"
        sx={{ mt: 2, height: 112, borderRadius: 2, border: '1px dashed', borderColor: 'divider', color: 'text.secondary', textTransform: 'none', overflow: 'hidden' }}
      >
        {url ? <BoxImage src={url} /> : <><Icon n="photo" />Add a photo</>}
        <input type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </Button>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 2.5, py: 1, borderTop: 1, borderBottom: 1, borderColor: 'divider' }}>
        <Typography>Slept through the night</Typography>
        <Switch checked={slept} onChange={(_, checked) => setSlept(checked)} slotProps={{ input: { 'aria-label': 'Slept through the night' } }} />
      </Stack>
      <Button variant="contained" disabled={words > 500} onClick={save} sx={{ mt: 3, height: 52, borderRadius: 26, textTransform: 'none', bgcolor: 'text.primary', color: 'background.default' }}>Save entry</Button>
      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75 }}>{status}</Typography>
    </Stack>
  )
}

function BoxImage({ src }: { src: string }) {
  return <img src={src} alt="Today's photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
}

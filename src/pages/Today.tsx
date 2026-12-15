import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { capitaliseName, compressImage, formatDay, iso, ownFilePath, signedUrl, supabase, wordCount } from '../lib.ts'
import { Icon } from '../components/Icon.tsx'

const eyebrow = { fontSize: 12, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'text.secondary' }
const display = { fontFamily: 'Newsreader, serif', fontWeight: 400, fontSize: 40, lineHeight: 1.1, letterSpacing: '-0.01em', mt: 2 }

export function Today({ hh, name }: { hh: string; name: string }) {
  const [day, setDay] = useState(() => iso(new Date()))
  const [picking, setPicking] = useState(false)
  const [body, setBody] = useState('')
  const [slept, setSlept] = useState(false)
  const [path, setPath] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const words = wordCount(body)

  useEffect(() => {
    let cancelled = false
    setBody('')
    setSlept(false)
    setPath(null)
    setFile(null)
    setStatus('')
    if (fileInput.current) fileInput.current.value = ''
    supabase.from('entries').select('*').eq('day', day).maybeSingle().then(({ data }) => {
      console.log("🚀 ~ Today ~ data:", data)
      if (cancelled || !data) return
      setBody(data.body); setSlept(data.slept_through); setPath(data.image_path)
    })
    return () => { cancelled = true }
  }, [day])

  useEffect(() => {
    if (file) { const u = URL.createObjectURL(file); setUrl(u); return () => URL.revokeObjectURL(u) }
    if (!path) return setUrl(null)
    signedUrl(path).then(setUrl)
  }, [file, path])

  const save = async () => {
    setStatus('Saving…')
    let image_path = path
    console.log("🚀 ~ save ~ image_path:", image_path)
    if (file) {
      const blob = await compressImage(file)
      try {
        image_path = await entryPhotoPath(day)
      } catch (e) {
        return setStatus(e instanceof Error ? e.message : 'Sign in to change files')
      }
      console.log("🚀 ~ save ~ image_path:", image_path)
      const up = await supabase.storage.from('photos').upload(image_path, blob, { upsert: true, contentType: 'image/jpeg' })
      if (up.error) return setStatus(up.error.message)
    }
    const { error } = await supabase.from('entries')
      .upsert({ household_id: hh, day, body, slept_through: slept, image_path }, { onConflict: 'household_id,day' })
    if (error) return setStatus(error.message)
    setPath(image_path); setFile(null); setStatus('Saved')
  }

  const removePhoto = async () => {
    if (file) {
      setFile(null)
      if (fileInput.current) fileInput.current.value = ''
      return
    }
    if (!path) return
    // setStatus('Removing photo…')
    let image_path: string
    try {
      image_path = await entryPhotoPath(day)
    } catch (e) {
      return setStatus(e instanceof Error ? e.message : 'Sign in to change files')
    }
    const removed = await supabase.storage.from('photos').remove([image_path])
    if (removed.error) return setStatus(removed.error.message)
    const { error } = await supabase.from('entries').update({ image_path: null }).eq('household_id', hh).eq('day', day)
    if (error) return setStatus(error.message)
    setPath(null)
    // setStatus('Photo removed')
  }

  return (
    <Stack spacing={0}>
      <Typography sx={eyebrow}>{formatDay(day, { weekday: 'long' })}</Typography>
      <Stack direction="row" sx={{ alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <Typography component="h1" sx={display}>{formatDay(day, { day: 'numeric', month: 'long' })}</Typography>
        <IconButton aria-label="Choose a date" onClick={() => setPicking(true)} sx={{ mb: 0.5 }}>
          <Icon n="calendar" />
        </IconButton>
      </Stack>
      <DayPicker
        open={picking}
        value={day}
        onClose={() => setPicking(false)}
        onSelect={(next) => { setDay(next); setPicking(false) }}
      />
      <TextField
        id="entry"
        label={`${day === iso(new Date()) ? "Today's entry" : 'Entry'} for ${capitaliseName(name)}`}
        multiline
        minRows={6}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        variant="standard"
        sx={{ mt: 1, '& textarea': { fontFamily: 'Newsreader, serif', fontSize: 18, lineHeight: 1.6 } }}
      />
      <Typography variant="caption" color={words > 500 ? 'error' : 'text.secondary'} sx={{ textAlign: 'right', mt: 0.75 }}>{words} / 500 words</Typography>
      <Box sx={{ position: 'relative', mt: 2 }}>
        <Button
          component="label"
          sx={{ width: '100%', height: 112, borderRadius: 2, border: '1px dashed', borderColor: 'divider', color: 'text.secondary', textTransform: 'none', overflow: 'hidden' }}
        >
          {url ? <BoxImage src={url} /> : <><Icon n="photo" />Add a photo</>}
          <input ref={fileInput} type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </Button>
        {url && (
          <IconButton aria-label="Remove photo" onClick={removePhoto} sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.default' }}>
            <Icon n="close" size={18} />
          </IconButton>
        )}
      </Box>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 2.5, py: 1, borderTop: 1, borderBottom: 1, borderColor: 'divider' }}>
        <Typography>Slept through the night</Typography>
        <Switch checked={slept} onChange={(_, checked) => setSlept(checked)} slotProps={{ input: { 'aria-label': 'Slept through the night' } }} />
      </Stack>
      <Button variant="contained" disabled={words > 500} onClick={save} sx={{ mt: 3, height: 52, borderRadius: 26, textTransform: 'none', bgcolor: 'text.primary', color: 'background.default' }}>Save entry</Button>
      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75 }}>{status}</Typography>
    </Stack>
  )
}

function DayPicker({ open, value, onClose, onSelect }: { open: boolean; value: string; onClose: () => void; onSelect: (day: string) => void }) {
  const [month, setMonth] = useState(() => new Date())
  const today = iso(new Date())
  useEffect(() => {
    if (!open) return
    const selected = new Date(value + 'T00:00:00')
    setMonth(new Date(selected.getFullYear(), selected.getMonth(), 1))
  }, [open, value])
  const lead = (month.getDay() + 6) % 7
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const thisMonth = month.getFullYear() === new Date().getFullYear() && month.getMonth() === new Date().getMonth()

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-label="Choose a date">
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', px: 1, pt: 1 }}>
        <IconButton aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><Icon n="prev" size={20} /></IconButton>
        <Typography sx={{ fontFamily: 'Newsreader, serif', fontSize: 24 }}>{month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</Typography>
        <IconButton aria-label="Next month" disabled={thisMonth} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><Icon n="next" size={20} /></IconButton>
      </Stack>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', px: 2, pt: 2, pb: 3, gap: '6px 0' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <Typography key={i} component="b" sx={{ fontSize: 11, letterSpacing: '0.08em', color: 'text.secondary', pb: 1 }}>{d}</Typography>)}
        {Array.from({ length: lead }, (_, i) => <span key={'e' + i} />)}
        {Array.from({ length: days }, (_, i) => {
          const key = iso(new Date(month.getFullYear(), month.getMonth(), i + 1))
          const future = key > today
          return (
            <ButtonBase
              key={key}
              disabled={future}
              aria-label={formatDay(key, { weekday: 'long', day: 'numeric', month: 'long' })}
              aria-pressed={key === value}
              onClick={() => onSelect(key)}
              sx={{ width: 40, height: 40, mx: 'auto', borderRadius: '50%', bgcolor: key === value ? 'text.primary' : 'transparent', color: key === value ? 'background.default' : 'text.primary', fontWeight: key === value ? 500 : 400, opacity: future ? 0.35 : 1 }}
            >
              {i + 1}
            </ButtonBase>
          )
        })}
      </Box>
    </Dialog>
  )
}

function entryPhotoPath(day: string) {
  return ownFilePath(`entries/${day}.jpg`)
}

function BoxImage({ src }: { src: string }) {
  return <img src={src} alt="Today's photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
}

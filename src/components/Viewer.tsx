import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { formatDay, signedUrl, supabase } from '../lib.ts'
import type { Milestone } from '../types.ts'
import { Icon } from './Icon.tsx'

export function Viewer({ m, onClose, onDeleted }: { m: Milestone; onClose: () => void; onDeleted: () => void }) {
  const [url, setUrl] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (m.media_path) signedUrl(m.media_path).then(setUrl)
  }, [m])

  const remove = async () => {
    setBusy(true)
    setErr('')
    const { error } = await supabase.from('milestones').delete().eq('id', m.id)
    if (error) {
      setBusy(false)
      return setErr(error.message)
    }
    if (m.media_path) await supabase.storage.from('photos').remove([m.media_path])
    onDeleted()
  }

  return (
    <Dialog
      open
      fullScreen
      onClose={onClose}
      aria-label={m.title}
      slotProps={{ paper: { sx: { bgcolor: '#17151C', color: '#F7F6F3', display: 'flex', alignItems: 'center', px: '28px', pt: '56px' } } }}
    >
      <Box sx={{ width: '100%', maxWidth: 430, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <IconButton aria-label="Close" onClick={onClose} sx={{ alignSelf: 'flex-end', color: 'inherit', mr: -1.5 }}>
          <Icon n="close" />
        </IconButton>
        {m.media_path && (
          <Box sx={{ height: 'min(60vh, 420px)', mt: 1.5, borderRadius: '18px', bgcolor: '#2B2833', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {url && m.media_type === 'image' && <Box component="img" src={url} alt={m.title} sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
            {url && m.media_type === 'video' && <Box component="video" src={url} controls playsInline sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
          </Box>
        )}
        <Typography sx={{ mt: 3.5, mb: 1, fontSize: 12, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#B8B4C2' }}>
          {formatDay(m.achieved_on, { day: 'numeric', month: 'short', year: 'numeric' })}
        </Typography>
        <Typography component="h2" sx={{ mt: 0.75, fontFamily: 'Newsreader, serif', fontWeight: 400, fontSize: 32, lineHeight: 1.15, mt: 1 }}>
          {m.title}
        </Typography>
        <Box sx={{ mt: 'auto', pb: 3.5 }}>
          {err && <Typography variant="caption" sx={{ display: 'block', mb: 1.5, color: '#e57373' }}>{err}</Typography>}
          <Button disabled={busy} onClick={remove} sx={{ width: '100%', height: 52, borderRadius: 26, textTransform: 'none', color: 'inherit', border: '1px solid #46424F' }}>
            Delete
          </Button>
        </Box>
      </Box>
    </Dialog>
  )
}

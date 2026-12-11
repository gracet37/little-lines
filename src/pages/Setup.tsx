import { useState } from 'react'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { supabase } from '../lib.ts'

const display = { fontFamily: 'Newsreader, serif', fontWeight: 400, fontSize: 40, lineHeight: 1.1, letterSpacing: '-0.01em' }

export function Setup({ uid, onDone }: { uid: string; onDone: (id: string) => void }) {
  const [err, setErr] = useState('')
  const join = async (id: string, create: boolean) => {
    if (create) {
      const r = await supabase.from('households').insert({ id })
      if (r.error) return setErr(r.error.message)
    }
    const { error } = await supabase.from('members').insert({ user_id: uid, household_id: id })
    error ? setErr(error.message) : onDone(id)
  }
  return (
    <Stack spacing={2} sx={{ textAlign: 'center', pt: 10, px: 3.5, maxWidth: 360, mx: 'auto' }}>
      <Typography component="h1" sx={display}>Little Lines. Your baby's memories in one place.</Typography>
      <Button variant="contained" onClick={() => join(crypto.randomUUID(), true)} sx={{ height: 52, borderRadius: 26, textTransform: 'none', bgcolor: 'text.primary', color: 'background.default' }}>Start a new journal</Button>
      {err && <Typography variant="caption" color="error">{err}</Typography>}
    </Stack>
  )
}

import { useState } from 'react'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { supabase } from '../lib.ts'

const display = { fontFamily: 'Newsreader, serif', fontWeight: 400, fontSize: 40, lineHeight: 1.1, letterSpacing: '-0.01em' }

export function Auth({ onCreate }: { onCreate: () => void }) {
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const go = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
    setMsg(error ? error.message : '')
  }
  return (
    <Stack spacing={2} sx={{ textAlign: 'center', pt: 10, px: 3.5, maxWidth: 360, mx: 'auto' }}>
      <Typography component="h1" sx={display}>Little Lines.</Typography>
      <TextField variant="standard" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Email' } }} />
      <TextField variant="standard" placeholder="Password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Password' } }} />
      <Button variant="contained" onClick={go} sx={{ height: 52, borderRadius: 26, textTransform: 'none', bgcolor: 'text.primary', color: 'background.default' }}>Sign in</Button>
      <Button onClick={onCreate} sx={{ textTransform: 'none', color: 'text.secondary' }}>Create account</Button>
      <Typography variant="caption" color="text.secondary">{msg}</Typography>
    </Stack>
  )
}

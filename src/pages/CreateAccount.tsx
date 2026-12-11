import { useState } from 'react'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { supabase } from '../lib.ts'

const display = { fontFamily: 'Newsreader, serif', fontWeight: 400, fontSize: 40, lineHeight: 1.1, letterSpacing: '-0.01em' }

export function CreateAccount({
  name,
  birthday,
  onNameChange,
  onBirthdayChange,
  onBack,
}: {
  name: string
  birthday: string
  onNameChange: (name: string) => void
  onBirthdayChange: (birthday: string) => void
  onBack: () => void
}) {
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const [isError, setIsError] = useState(false)
  const [busy, setBusy] = useState(false)

  const showMsg = (message: string, error = false) => {
    setMsg(message)
    setIsError(error)
  }

  const create = async () => {
    const childName = name.trim()
    const childBirthday = birthday.trim()
    if (!email.trim() || !pw || !childName || !childBirthday) {
      showMsg("Enter your email, password, and your child's name and birthday.")
      return
    }
    setBusy(true)
    showMsg('')
    onNameChange(childName)
    onBirthdayChange(childBirthday)
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: pw,
      options: {
        data: {
          child_name: childName,
          child_birthday: childBirthday,
        },
      },
    })
    if (error) {
      setBusy(false)
      showMsg(error.message, true)
      return
    }
    if (!data.session) {
      const signed = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
      if (signed.error) {
        setBusy(false)
        showMsg(signed.error.message, true)
        return
      }
    }
    setBusy(false)
  }

  return (
    <Stack spacing={2} sx={{ textAlign: 'center', pt: 10, px: 3.5, maxWidth: 360, mx: 'auto' }}>
      <Typography component="h1" sx={display}>Little Lines.</Typography>
      <TextField variant="standard" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Email' } }} />
      <TextField variant="standard" placeholder="Password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Password' } }} />
      <TextField variant="standard" placeholder="Child's name" value={name} onChange={(e) => onNameChange(e.target.value)} slotProps={{ htmlInput: { 'aria-label': "Child's name" } }} />
      <TextField variant="standard" type="date" value={birthday} onChange={(e) => onBirthdayChange(e.target.value)} slotProps={{ htmlInput: { 'aria-label': "Child's birthday" } }} />
      <Button variant="contained" disabled={busy} onClick={create} sx={{ height: 52, borderRadius: 26, textTransform: 'none', bgcolor: 'text.primary', color: 'background.default' }}>{busy ? 'Creating account…' : 'Create account'}</Button>
      <Button onClick={onBack} sx={{ textTransform: 'none', color: 'text.secondary' }}>Sign in</Button>
      <Typography variant="caption" color={isError ? 'error' : 'text.secondary'}>{msg}</Typography>
    </Stack>
  )
}

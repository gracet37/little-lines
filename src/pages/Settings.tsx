import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

const eyebrow = { fontSize: 12, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'text.secondary' }
const display = { fontFamily: 'Newsreader, serif', fontWeight: 400, fontSize: 40, lineHeight: 1.1, letterSpacing: '-0.01em' }

export function Settings({
  name,
  birthday,
  onNameChange,
  onBirthdayChange,
  onBack,
  hh,
}: {
  name: string
  birthday: string
  onNameChange: (name: string) => void
  onBirthdayChange: (birthday: string) => void
  onBack: () => void
  hh: string
}) {
  const [saved, setSaved] = useState(false)

  const save = () => {
    onNameChange(name.trim())
    setSaved(true)
  }

  return (
    <>
      <Button onClick={onBack} sx={{ textTransform: 'none', color: 'text.secondary', px: 0 }}>Back</Button>
      <Typography sx={{ ...eyebrow, mt: 2.5 }}>Your child</Typography>
      <Typography component="h1" sx={display}>Settings</Typography>
      <Stack component="form" spacing={2} sx={{ mt: 3.5 }} onSubmit={(e) => { e.preventDefault(); save() }}>
        <TextField variant="standard" label="Name" placeholder="Child's name" value={name} onChange={(e) => { onNameChange(e.target.value); setSaved(false) }} slotProps={{ htmlInput: { 'aria-label': "Child's name" } }} />
        <TextField variant="standard" label="Birthday" type="date" value={birthday} onChange={(e) => { onBirthdayChange(e.target.value); setSaved(false) }} slotProps={{ inputLabel: { shrink: true }, htmlInput: { 'aria-label': 'Birthday' } }} />
        <Button type="submit" variant="contained" sx={{ height: 52, borderRadius: 26, textTransform: 'none', bgcolor: 'text.primary', color: 'background.default' }}>Save</Button>
        {saved && <Typography variant="caption" color="text.secondary">Saved</Typography>}
      </Stack>
      <Typography variant="caption" color="text.secondary" sx={{ position: 'fixed', bottom: 84, left: '50%', transform: 'translateX(-50%)', width: 'min(430px, 100%)', px: 3.5, py: 1.25, bgcolor: 'background.default' }}>
        Partner invite code: <Box component="code">{hh}</Box>
      </Typography>
    </>
  )
}

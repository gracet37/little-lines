import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { formatDay, iso, supabase } from '../lib.ts'
import type { Milestone } from '../types.ts'
import { Icon } from '../components/Icon.tsx'
import { Viewer } from '../components/Viewer.tsx'

type CalendarMode = 'sleep' | 'milestones'

const eyebrow = { fontSize: 12, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'text.secondary' }

export function Calendar() {
  const [month, setMonth] = useState(() => { const d = new Date(); d.setDate(1); return d })
  const [mode, setMode] = useState<CalendarMode>('milestones')
  const [slept, setSlept] = useState<Set<string>>(new Set())
  const [ms, setMs] = useState<Milestone[]>([])
  const [open, setOpen] = useState<Milestone | null>(null)

  useEffect(() => {
    const from = iso(month), to = iso(new Date(month.getFullYear(), month.getMonth() + 1, 0))
    supabase.from('entries').select('day').eq('slept_through', true).gte('day', from).lte('day', to)
      .then(({ data }) => setSlept(new Set((data ?? []).map((r) => r.day))))
    supabase.from('milestones').select('*').gte('achieved_on', from).lte('achieved_on', to).order('achieved_on')
      .then(({ data }) => setMs((data ?? []) as Milestone[]))
  }, [month])

  const lead = (month.getDay() + 6) % 7 // Monday first
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1))
  const sleep = mode === 'sleep'

  return (
    <>
      {/* {name && <Typography sx={eyebrow}>{name}</Typography>} */}
      <Select
        value={mode}
        aria-label="Calendar view"
        onChange={(e) => setMode(e.target.value as CalendarMode)}
        size="small"
        sx={{ height: 36, borderRadius: 18, fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase' }}
      >
        <MenuItem value="sleep">Sleep</MenuItem>
        <MenuItem value="milestones">Milestones</MenuItem>
      </Select>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 3 }}>
        <IconButton aria-label="Previous month" onClick={() => shift(-1)}><Icon n="prev" size={20} /></IconButton>
        <Typography component="h2" sx={{ fontFamily: 'Newsreader, serif', fontSize: 32, lineHeight: 1.1 }}>{month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</Typography>
        <IconButton aria-label="Next month" onClick={() => shift(1)}><Icon n="next" size={20} /></IconButton>
      </Stack>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', mt: 3, gap: '6px 0' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <Typography key={i} component="b" sx={{ fontSize: 11, letterSpacing: '0.08em', color: 'text.secondary', pb: 1 }}>{d}</Typography>)}
        {Array.from({ length: lead }, (_, i) => <span key={'e' + i} />)}
        {Array.from({ length: days }, (_, i) => {
          const key = iso(new Date(month.getFullYear(), month.getMonth(), i + 1))
          const hit = sleep ? null : ms.find((m) => m.achieved_on === key)
          const sleptNight = sleep && slept.has(key)
          if (hit) return (
            <ButtonBase key={key} aria-label={`Open ${hit.title}`} onClick={() => setOpen(hit)} sx={{ width: 40, height: 40, mx: 'auto', borderRadius: '50%', border: '1.5px solid', borderColor: 'primary.main', color: 'primary.main', fontWeight: 500 }}>{i + 1}</ButtonBase>
          )
          return (
            <Box key={key} sx={{ width: 40, height: 40, mx: 'auto', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: sleptNight ? 'primary.main' : 'transparent', color: sleptNight ? 'background.default' : 'text.primary', fontWeight: sleptNight ? 500 : 400 }}>{i + 1}</Box>
          )
        })}
      </Box>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 3, pt: 2.5, borderTop: 1, borderColor: 'divider' }}>
        <Typography sx={{ fontFamily: 'Newsreader, serif', fontSize: 44, lineHeight: 1, color: 'text.primary' }}>{sleep ? slept.size : ms.length}</Typography>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: sleep ? 'primary.main' : 'transparent', border: sleep ? 0 : '1.5px solid', borderColor: 'primary.main' }} />
          <Typography variant="body2" color="text.secondary">{sleep ? 'nights slept through this month' : 'milestones this month'}</Typography>
        </Stack>
      </Stack>
      {!sleep && (
        <Stack component="ul" sx={{ listStyle: 'none', m: 0, mt: 2, p: 0 }}>
          {ms.map((m) => (
            <Box component="li" key={m.id} sx={{ borderTop: 1, borderColor: 'divider' }}>
              <ButtonBase onClick={() => setOpen(m)} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', width: '100%', py: 1.25, justifyContent: 'flex-start', textAlign: 'left' }}>
                <Typography sx={{ ...eyebrow, width: 72, flexShrink: 0, whiteSpace: 'nowrap', lineHeight: '24px' }}>{formatDay(m.achieved_on, { day: 'numeric', month: 'short' })}</Typography>
                <Typography component="h3" sx={{ flex: 1, minWidth: 0, fontFamily: 'Newsreader, serif', fontSize: 20, lineHeight: '24px', textAlign: 'left' }}>{m.title}</Typography>
                {m.media_type && <Typography sx={{ ...eyebrow, flexShrink: 0, lineHeight: '24px', color: 'primary.main' }}>{m.media_type === 'video' ? 'Video' : 'Photo'}</Typography>}
              </ButtonBase>
            </Box>
          ))}
        </Stack>
      )}
      {open && (
        <Viewer
          m={open}
          onClose={() => setOpen(null)}
          onDeleted={() => {
            setMs((items) => items.filter((item) => item.id !== open.id))
            setOpen(null)
          }}
        />
      )}
    </>
  )
}

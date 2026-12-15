import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import CssBaseline from '@mui/material/CssBaseline'
import Stack from '@mui/material/Stack'
import { ThemeProvider } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { supabase } from './lib.ts'
import { theme } from './theme.ts'
import type { Page } from './types.ts'
import { Menu } from './components/Menu.tsx'
import { Nav } from './components/Nav.tsx'
import { Auth } from './pages/Auth.tsx'
import { CreateAccount } from './pages/CreateAccount.tsx'
import { Setup } from './pages/Setup.tsx'
import { Today } from './pages/Today.tsx'
import { Calendar } from './pages/Calendar.tsx'
import { Milestones } from './pages/Milestones.tsx'
import { Settings } from './pages/Settings.tsx'
import { Memories } from './pages/Memories.tsx'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  console.log("🚀 ~ App ~ session:", session)
  const [hh, setHh] = useState<string | null | undefined>(undefined)
  const [page, setPage] = useState<Page>('today')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [name, setName] = useState('')
  const [birthday, setBirthday] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) {
      setHh(undefined)
      setName('')
      setBirthday('')
      return
    }
    const meta = session.user.user_metadata
    setName(typeof meta.child_name === 'string' ? meta.child_name : '')
    setBirthday(typeof meta.child_birthday === 'string' ? meta.child_birthday : '')
    let cancelled = false
    const loadHousehold = async () => {
      const existing = await supabase.from('members').select('household_id').maybeSingle()
      if (cancelled) return
      if (existing.data?.household_id) {
        setHh(existing.data.household_id)
        return
      }
      const id = crypto.randomUUID()
      const household = await supabase.from('households').insert({ id })
      if (cancelled) return
      if (household.error) {
        setHh(null)
        return
      }
      const member = await supabase.from('members').insert({ user_id: session.user.id, household_id: id })
      if (cancelled) return
      if (member.error) {
        const again = await supabase.from('members').select('household_id').maybeSingle()
        if (!cancelled) setHh(again.data?.household_id ?? null)
        return
      }
      setHh(id)
    }
    loadHousehold()
    return () => { cancelled = true }
  }, [session])

  const inJournal = Boolean(session) && typeof hh === 'string'
  const pageSx = { maxWidth: 430, mx: 'auto', pt: '70px', px: '28px', pb: '148px' }

  console.log({ session, hh, settingsOpen })

  return (
    <ThemeProvider theme={theme} defaultMode="system">
      <CssBaseline />
      <Box sx={{ position: 'relative', maxWidth: 430, minHeight: '100vh', mx: 'auto' }}>
        {session && <Menu
          onSettings={() => setSettingsOpen(true)}
          onLogout={() => {
            setSettingsOpen(false)
            setCreating(false)
            supabase.auth.signOut()
          }}
        />}
        {session && hh && !settingsOpen ? (
          <Box component="main" sx={pageSx}>
            {page === 'today' && <Today hh={hh} name={name} />}
            {page === 'calendar' && <Calendar />}
            {page === 'milestones' && <Milestones hh={hh} name={name} />}
            {page === 'memories' && <Memories name={name} />}
          </Box>
        ) : settingsOpen ? (
          <Box component="main" sx={pageSx}>
            <Settings
              name={name}
              birthday={birthday}
              onNameChange={setName}
              onBirthdayChange={setBirthday}
              onBack={() => setSettingsOpen(false)}
              hh={hh ?? ''}
            />
          </Box>
        ) : !session ? (
          creating ? (
            <CreateAccount
              name={name}
              birthday={birthday}
              onNameChange={setName}
              onBirthdayChange={setBirthday}
              onBack={() => setCreating(false)}
            />
          ) : (
            <Auth onCreate={() => setCreating(true)} />
          )
        ) : hh === undefined ? (
          <Stack sx={{ alignItems: 'center', pt: 10 }}>
            <CircularProgress size={28} />
            <Typography variant="body2" color="text.secondary">Loading…</Typography>
          </Stack>
        ) : (
          <Setup uid={session.user.id} onDone={setHh} />
        )}
        {inJournal && (
          <Nav
            page={page}
            onChange={(next) => {
              setSettingsOpen(false)
              setPage(next)
            }}
          />
        )}
      </Box>
    </ThemeProvider>
  )
}

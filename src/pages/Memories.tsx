import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { capitaliseName, signedUrl, supabase } from '../lib.ts'
import { Icon } from '../components/Icon.tsx'

type Entry = { id: string; day: string; body: string; image_path: string | null; slept_through: boolean }

const eyebrow = { fontSize: 12, fontWeight: 500, letterSpacing: '0.1em', color: 'text.secondary' }
const display = { fontFamily: 'Newsreader, serif', fontWeight: 400, fontSize: 40, lineHeight: 1.1, letterSpacing: '-0.01em', mt: 1 }

const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', o)

const summarize = (t: string, max = 50) => {
    const w = t.trim().split(/\s+/)
    return w.length > max ? w.slice(0, max).join(' ').replace(/[.,;:!?]+$/, '') + '\u2026' : t.trim()
}

export function Memories({ name }: { name: string }) {
    const [items, setItems] = useState<Entry[]>([])
    const [loaded, setLoaded] = useState(false)
    const [open, setOpen] = useState<Entry | null>(null)
    useEffect(() => {
        supabase.from('entries').select('*').order('day', { ascending: false }).limit(365)
            .then(({ data }) => { setItems((data ?? []) as Entry[]); setLoaded(true) })
    }, [])

    return (
        <>
            <Typography sx={eyebrow}>{name ? capitaliseName(name) : "Our baby's"}</Typography>
            <Typography component="h1" sx={display}>Memories</Typography>
            <Stack component="ol" sx={{ listStyle: 'none', m: 0, mt: 3, pl: 3.25, borderLeft: 1, borderColor: 'divider' }}>
                {items.map((e, i) => (
                    <Box component="li" key={e.id} sx={{ position: 'relative', pb: 2.75 }}>
                        <Box sx={{ position: 'absolute', left: -32, top: 3, width: 11, height: 11, borderRadius: '50%', bgcolor: i === 0 ? 'primary.main' : 'background.default', border: '1px solid', borderColor: i === 0 ? 'primary.main' : 'text.secondary' }} />
                        <ButtonBase onClick={() => setOpen(e)} aria-label={`Open entry from ${fmt(e.day, { day: 'numeric', month: 'long' })}`} sx={{ display: 'flex', width: '100%', alignItems: 'flex-start', gap: 1.5, textAlign: 'left' }}>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography sx={eyebrow}>{fmt(e.day, { weekday: 'short', day: 'numeric', month: 'short' })}</Typography>
                                <Typography sx={{ mt: 0.5 }}>{summarize(e.body) || 'No text'}</Typography>
                                <Stack direction="row" spacing={1.5} sx={{ mt: 0.75, color: 'primary.main', fontSize: 12, fontWeight: 500 }}>
                                    {e.image_path && <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5 }}><Icon n="photo" size={15} />Photo</Stack>}
                                    {e.slept_through && <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5 }}><Icon n="moon" size={15} />Slept through</Stack>}
                                </Stack>
                            </Box>
                            {e.image_path && <Thumb path={e.image_path} />}
                        </ButtonBase>
                    </Box>
                ))}
                {loaded && !items.length && <Typography variant="caption" color="text.secondary">No entries yet. Write your first one on Today.</Typography>}
            </Stack>
            {open && (
                <EntryModal
                    e={open}
                    onClose={() => setOpen(null)}
                    onDeleted={() => {
                        setItems((list) => list.filter((item) => item.id !== open.id))
                        setOpen(null)
                    }}
                />
            )}
        </>
    )
}

function Thumb({ path }: { path: string }) {
    const [url, setUrl] = useState<string | null>(null)
    useEffect(() => { signedUrl(path).then(setUrl) }, [path])
    if (!url) return null
    return <Box component="img" src={url} alt="" sx={{ width: 64, height: 64, borderRadius: 1, objectFit: 'cover', flexShrink: 0 }} />
}

function EntryModal({ e, onClose, onDeleted }: { e: Entry; onClose: () => void; onDeleted: () => void }) {
    const [url, setUrl] = useState<string | null>(null)
    const [err, setErr] = useState('')
    const [busy, setBusy] = useState(false)
    useEffect(() => {
        if (e.image_path) signedUrl(e.image_path).then(setUrl)
    }, [e])

    const remove = async () => {
        setBusy(true)
        setErr('')
        const { error } = await supabase.from('entries').delete().eq('id', e.id)
        if (error) {
            setBusy(false)
            return setErr(error.message)
        }
        if (e.image_path) await supabase.storage.from('photos').remove([e.image_path])
        onDeleted()
    }

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-label="Entry details" slotProps={{ paper: { sx: { minHeight: '70vh', display: 'flex', flexDirection: 'column' } } }}>
            <IconButton aria-label="Close" onClick={onClose} sx={{ alignSelf: 'flex-end' }}><Icon n="close" /></IconButton>
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                {e.image_path && url && <Box component="img" src={url} alt="Photo from this day" sx={{ width: '100%', borderRadius: 2, maxHeight: 320, objectFit: 'cover' }} />}
                <Typography component="h2" sx={{ fontFamily: 'Newsreader, serif', fontSize: 28, lineHeight: 1.15, mt: 2 }}>{fmt(e.day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</Typography>
                {e.slept_through && (
                    <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5, mt: 1.25, color: 'primary.main', fontSize: 12, fontWeight: 500 }}>
                        <Icon n="moon" size={15} />Slept through the night
                    </Stack>
                )}
                <Typography sx={{ mt: 2 }}>{e.body || 'No text for this day.'}</Typography>
                <Box sx={{ mt: 'auto', pt: 3 }}>
                    {err && <Typography variant="caption" color="error" sx={{ display: 'block', mb: 1 }}>{err}</Typography>}
                    <Button variant="outlined" disabled={busy} onClick={remove} sx={{ width: '100%', height: 52, borderRadius: 26, textTransform: 'none' }}>Delete</Button>
                </Box>
            </DialogContent>
        </Dialog>
    )
}

import { useEffect, useState } from 'react'
import { formatDay, signedUrl, supabase } from '../lib.ts'
import type { Milestone } from '../types.ts'
import { Icon } from './Icon.tsx'

export function Viewer({ m, onClose, onDeleted }: { m: Milestone; onClose: () => void; onDeleted: () => void }) {
  const [url, setUrl] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (m.media_path) signedUrl(m.media_path).then(setUrl)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [m, onClose])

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
    <div className="viewer" role="dialog" aria-modal="true" aria-label={m.title}>
      <button className="x" onClick={onClose} aria-label="Close"><Icon n="close" /></button>
      <div className="media">
        {!m.media_path && <span>No photo or video attached</span>}
        {url && m.media_type === 'image' && <img src={url} alt={m.title} />}
        {url && m.media_type === 'video' && <video src={url} controls playsInline />}
      </div>
      <div className="eb">{formatDay(m.achieved_on, { day: 'numeric', month: 'short', year: 'numeric' })}</div>
      <h2>{m.title}</h2>
      <div className="viewer-end">
        {err && <p className="viewer-err">{err}</p>}
        <button className="delete" onClick={remove} disabled={busy}>Delete</button>
      </div>
    </div>
  )
}

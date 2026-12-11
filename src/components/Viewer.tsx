import { useEffect, useState } from 'react'
import { formatDay, signedUrl } from '../lib.ts'
import type { Milestone } from '../types.ts'
import { Icon } from './Icon.tsx'

export function Viewer({ m, onClose }: { m: Milestone; onClose: () => void }) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (m.media_path) signedUrl(m.media_path).then(setUrl)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [m, onClose])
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
    </div>
  )
}

import { useState } from 'react'
import IconButton from '@mui/material/IconButton'
import MuiMenu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { Icon } from './Icon.tsx'

export function Menu({ onSettings, onLogout }: { onSettings: () => void; onLogout: () => void }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const close = () => setAnchor(null)

  return (
    <>
      <IconButton
        aria-label="Menu"
        aria-haspopup="menu"
        aria-expanded={anchor ? true : undefined}
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{ position: 'absolute', top: 12, right: 12, zIndex: 5 }}
      >
        <Icon n="menu" />
      </IconButton>
      <MuiMenu anchorEl={anchor} open={Boolean(anchor)} onClose={close} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <MenuItem onClick={() => { close(); onSettings() }}>Settings</MenuItem>
        <MenuItem onClick={() => { close(); onLogout() }}>Log out</MenuItem>
      </MuiMenu>
    </>
  )
}

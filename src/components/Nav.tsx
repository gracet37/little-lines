import BottomNavigation from '@mui/material/BottomNavigation'
import BottomNavigationAction from '@mui/material/BottomNavigationAction'
import { PAGES, type Page } from '../types.ts'
import { Icon } from './Icon.tsx'

export function Nav({ page, onChange }: { page: Page; onChange: (page: Page) => void }) {
  return (
    <BottomNavigation
      value={page}
      onChange={(_event, next: Page) => onChange(next)}
      showLabels
      aria-label="Main"
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 84,
        borderTop: 1,
        borderColor: 'divider',
        bgcolor: 'background.default',
        '& .MuiBottomNavigationAction-label': { textTransform: 'capitalize' },
      }}
    >
      {PAGES.map((p) => (
        <BottomNavigationAction key={p} label={p} value={p} icon={<Icon n={p} />} />
      ))}
    </BottomNavigation>
  )
}

const ICONS = {
  today: 'M4 20h4L19 9l-4-4L4 16z',
  calendar: 'M3.5 10h17M8 3v4M16 3v4M6.5 5h11a3 3 0 013 3v9a3 3 0 01-3 3h-11a3 3 0 01-3-3V8a3 3 0 013-3z',
  milestones: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  photo: 'M6 5h12a3 3 0 013 3v8a3 3 0 01-3 3H6a3 3 0 01-3-3V8a3 3 0 013-3zM12 9a3 3 0 100 6 3 3 0 000-6z',
  video: 'M12 3a9 9 0 100 18 9 9 0 000-18zM10 8.5l5 3.5-5 3.5z',
  close: 'M6 6l12 12M18 6L6 18',
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  menu: 'M4 7h16M4 12h16M4 17h16',
  memories: 'M6 4h12a2 2 0 012 2v14l-8-4-8 4V6a2 2 0 012-2z',
  moon: 'M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z',
} as const

export type IconName = keyof typeof ICONS

export function Icon({ n, size = 22 }: { n: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d={ICONS[n]} />
    </svg>
  )
}

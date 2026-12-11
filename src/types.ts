export const PAGES = ['today', 'calendar', 'milestones', 'memories'] as const

export type Page = (typeof PAGES)[number]

export type Milestone = {
  id: string
  title: string
  achieved_on: string
  media_path: string | null
  media_type: 'image' | 'video' | null
}

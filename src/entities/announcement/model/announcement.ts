export const CATEGORIES = [
  'Health',
  'Transport',
  'Education',
  'Infrastructure',
] as const

export type Category = (typeof CATEGORIES)[number]

export interface Announcement {
  id: number
  title: string
  body: string
  category: Category
  isUrgent: boolean
}

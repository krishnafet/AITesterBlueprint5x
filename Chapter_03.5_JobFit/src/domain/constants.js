export const STATUSES = [
  { id: 'wishlist', label: 'Wishlist', accent: 'slate' },
  { id: 'applied', label: 'Applied', accent: 'blue' },
  { id: 'follow-up', label: 'Follow-up', accent: 'violet' },
  { id: 'interview', label: 'Interview', accent: 'amber' },
  { id: 'offer', label: 'Offer', accent: 'green' },
  { id: 'rejected', label: 'Rejected', accent: 'rose' },
  { id: 'ghosted-withdrawn', label: 'Ghosted / Withdrawn', accent: 'gray' },
]

export const SOURCES = [
  'LinkedIn',
  'Naukri',
  'Referral',
  'Company site',
  'Recruiter',
  'Other',
]

export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite']
export const PRIORITIES = ['High', 'Medium', 'Low']
export const DEFAULT_PRIORITY = 'Medium'
export const TERMINAL_STATUSES = new Set(['rejected', 'ghosted-withdrawn'])

export const ACTIVE_STATUSES = new Set([
  'applied',
  'follow-up',
  'interview',
  'offer',
])

export function getStatusLabel(status) {
  return STATUSES.find((item) => item.id === status)?.label ?? 'Wishlist'
}

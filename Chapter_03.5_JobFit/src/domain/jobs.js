import {
  ACTIVE_STATUSES,
  DEFAULT_PRIORITY,
  PRIORITIES,
  SOURCES,
  STATUSES,
  WORK_MODES,
} from './constants'

const VALID_STATUS_IDS = new Set(STATUSES.map(({ id }) => id))

export function getTodayDate(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isAllowedHttpUrl(value) {
  if (!value?.trim()) return true

  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function getSafeJobUrl(value) {
  if (!value?.trim() || !isAllowedHttpUrl(value)) return null
  return new URL(value.trim()).href
}

export function validateJobDraft(draft) {
  const errors = {}
  const company = draft.company?.trim() ?? ''
  const role = draft.role?.trim() ?? ''
  const jobUrl = draft.jobUrl?.trim() ?? ''

  if (!company) errors.company = 'Company name is required.'
  if (!role) errors.role = 'Job title is required.'
  if (jobUrl && !isAllowedHttpUrl(jobUrl)) {
    errors.jobUrl = 'Enter a valid http or https URL.'
  }
  if (draft.source && !SOURCES.includes(draft.source)) {
    errors.source = 'Choose a listed application source.'
  }
  if (draft.workMode && !WORK_MODES.includes(draft.workMode)) {
    errors.workMode = 'Choose a listed work mode.'
  }
  if (draft.priority && !PRIORITIES.includes(draft.priority)) {
    errors.priority = 'Choose High, Medium, or Low.'
  }
  if (draft.status && !VALID_STATUS_IDS.has(draft.status)) {
    errors.status = 'Choose a valid job status.'
  }
  if (draft.contactEmail?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.contactEmail.trim())) {
    errors.contactEmail = 'Enter a valid email address.'
  }

  return errors
}

function normalizeRound(round) {
  return {
    id: round.id || crypto.randomUUID(),
    name: round.name?.trim() ?? '',
    date: round.date ?? '',
    result: round.result?.trim() ?? '',
    questionsAsked: round.questionsAsked?.trim() ?? '',
  }
}

function normalizeFields(input) {
  return {
    company: input.company.trim(),
    role: input.role.trim(),
    jobUrl: input.jobUrl?.trim() ?? '',
    source: SOURCES.includes(input.source) ? input.source : 'Other',
    resumeName: input.resumeName?.trim() ?? '',
    dateApplied: input.dateApplied ?? '',
    location: input.location?.trim() ?? '',
    workMode: WORK_MODES.includes(input.workMode) ? input.workMode : '',
    salaryRange: input.salaryRange?.trim() ?? '',
    priority: PRIORITIES.includes(input.priority) ? input.priority : DEFAULT_PRIORITY,
    nextAction: input.nextAction?.trim() ?? '',
    nextActionDueDate: input.nextActionDueDate ?? '',
    contactName: input.contactName?.trim() ?? '',
    contactEmail: input.contactEmail?.trim() ?? '',
    contactPhone: input.contactPhone?.trim() ?? '',
    jobDescription: input.jobDescription?.trim() ?? '',
    interviewRounds: Array.isArray(input.interviewRounds)
      ? input.interviewRounds.map(normalizeRound)
      : [],
    notes: input.notes?.trim() ?? '',
    status: VALID_STATUS_IDS.has(input.status) ? input.status : 'wishlist',
  }
}

function initialAppliedDate(status, dateApplied, now) {
  if (dateApplied) return dateApplied
  return ACTIVE_STATUSES.has(status) ? getTodayDate(now) : ''
}

export function createJob(input, now = new Date()) {
  const errors = validateJobDraft(input)
  if (Object.keys(errors).length > 0) {
    const error = new Error('Job details are invalid.')
    error.validationErrors = errors
    throw error
  }

  const fields = normalizeFields(input)
  const timestamp = now.toISOString()

  return {
    id: input.id || crypto.randomUUID(),
    ...fields,
    dateApplied: initialAppliedDate(fields.status, fields.dateApplied, now),
    statusHistory: [{ status: fields.status, timestamp }],
    createdAt: timestamp,
    updatedAt: timestamp,
    position: Number.isFinite(input.position) ? input.position : now.getTime(),
  }
}

export function moveJob(job, nextStatus, now = new Date()) {
  if (!VALID_STATUS_IDS.has(nextStatus)) {
    throw new Error(`Unknown job status: ${nextStatus}`)
  }
  if (job.status === nextStatus) return job

  return {
    ...job,
    status: nextStatus,
    dateApplied: initialAppliedDate(nextStatus, job.dateApplied, now),
    statusHistory: [
      ...job.statusHistory,
      { status: nextStatus, timestamp: now.toISOString() },
    ],
    updatedAt: now.toISOString(),
  }
}

export function updateJob(job, input, now = new Date()) {
  const errors = validateJobDraft(input)
  if (Object.keys(errors).length > 0) {
    const error = new Error('Job details are invalid.')
    error.validationErrors = errors
    throw error
  }

  const statusChanged = input.status !== job.status
  const base = statusChanged ? moveJob(job, input.status, now) : job
  const fields = normalizeFields(input)

  return {
    ...base,
    ...fields,
    id: job.id,
    dateApplied: fields.dateApplied || base.dateApplied,
    statusHistory: base.statusHistory,
    createdAt: job.createdAt,
    updatedAt: now.toISOString(),
    position: job.position,
  }
}

export function compareJobsByPosition(a, b) {
  return a.position - b.position || a.createdAt.localeCompare(b.createdAt)
}

export function daysSince(dateValue, now = new Date()) {
  if (!dateValue) return null
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
    ? new Date(`${dateValue}T00:00:00`)
    : new Date(dateValue)

  if (Number.isNaN(date.getTime())) return null

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.max(0, Math.floor((startOfToday - startOfDate) / 86_400_000))
}

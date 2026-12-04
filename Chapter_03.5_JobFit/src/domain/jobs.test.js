import { describe, expect, it } from 'vitest'
import {
  createJob,
  daysSince,
  getSafeJobUrl,
  getTodayDate,
  moveJob,
  updateJob,
  validateJobDraft,
} from './jobs'

const validDraft = {
  company: 'Example Company',
  role: 'QA Engineer',
  source: 'Other',
  status: 'wishlist',
}

describe('job data model', () => {
  it('creates a Wishlist job without an applied date', () => {
    const now = new Date('2026-06-05T12:00:00.000Z')
    const job = createJob(validDraft, now)

    expect(job.id).toBeTruthy()
    expect(job.dateApplied).toBe('')
    expect(job.status).toBe('wishlist')
    expect(job.priority).toBe('Medium')
    expect(job.statusHistory).toEqual([
      { status: 'wishlist', timestamp: now.toISOString() },
    ])
    expect(job.createdAt).toBe(now.toISOString())
  })

  it.each(['applied', 'follow-up', 'interview', 'offer'])(
    'sets the applied date when created in %s',
    (status) => {
      const now = new Date('2026-06-05T12:00:00.000Z')
      const job = createJob({ ...validDraft, status }, now)

      expect(job.dateApplied).toBe(getTodayDate(now))
    },
  )

  it.each(['rejected', 'ghosted-withdrawn'])(
    'does not set an applied date when created in %s',
    (status) => {
      const now = new Date('2026-06-05T12:00:00.000Z')
      const job = createJob({ ...validDraft, status }, now)

      expect(job.dateApplied).toBe('')
    },
  )

  it('sets the applied date on first application and preserves it on later moves', () => {
    const firstDate = new Date('2026-06-05T12:00:00.000Z')
    const laterDate = new Date('2026-06-10T12:00:00.000Z')
    const job = createJob(validDraft, firstDate)
    const applied = moveJob(job, 'applied', firstDate)
    const interviewing = moveJob(applied, 'interview', laterDate)

    expect(applied.dateApplied).toBe(getTodayDate(firstDate))
    expect(interviewing.dateApplied).toBe(applied.dateApplied)
    expect(interviewing.statusHistory).toHaveLength(3)
    expect(interviewing.statusHistory.at(-1)).toEqual({
      status: 'interview',
      timestamp: laterDate.toISOString(),
    })
  })

  it('keeps the applied date unchanged when editing other fields', () => {
    const now = new Date('2026-06-05T12:00:00.000Z')
    const applied = createJob({ ...validDraft, status: 'applied' }, now)
    const updated = updateJob(applied, { ...applied, role: 'Senior QA Engineer' }, new Date('2026-06-08T12:00:00.000Z'))

    expect(updated.role).toBe('Senior QA Engineer')
    expect(updated.dateApplied).toBe(applied.dateApplied)
    expect(updated.createdAt).toBe(applied.createdAt)
    expect(updated.statusHistory).toEqual(applied.statusHistory)
  })

  it('validates required fields and accepts only http/https job URLs', () => {
    expect(validateJobDraft({ ...validDraft, company: '' })).toHaveProperty('company')
    expect(validateJobDraft({ ...validDraft, role: '' })).toHaveProperty('role')
    expect(validateJobDraft({ ...validDraft, jobUrl: 'javascript:alert(1)' })).toHaveProperty('jobUrl')
    expect(validateJobDraft({ ...validDraft, jobUrl: 'https://jobs.example.test/role' })).toEqual({})
  })

  it('returns only safe external URLs', () => {
    expect(getSafeJobUrl('https://jobs.example.test/role')).toBe('https://jobs.example.test/role')
    expect(getSafeJobUrl('javascript:alert(1)')).toBeNull()
    expect(getSafeJobUrl('')).toBeNull()
  })

  it('calculates elapsed calendar days without returning negative values', () => {
    const now = new Date('2026-06-07T12:00:00.000Z')

    expect(daysSince('2026-06-05', now)).toBe(2)
    expect(daysSince('2026-06-08', now)).toBe(0)
    expect(daysSince('', now)).toBeNull()
  })
})

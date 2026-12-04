import { useState } from 'react'
import { SOURCES, STATUSES, WORK_MODES, PRIORITIES } from '../domain/constants'

const EMPTY_JOB = {
  company: '',
  role: '',
  jobUrl: '',
  source: 'Other',
  resumeName: '',
  dateApplied: '',
  location: '',
  workMode: '',
  salaryRange: '',
  priority: 'Medium',
  nextAction: '',
  nextActionDueDate: '',
  contactName: '',
  contactEmail: '',
  contactPhone: '',
  jobDescription: '',
  interviewRounds: [],
  notes: '',
  status: 'wishlist',
}

function Field({ label, error, className = '', children }) {
  return (
    <label className={`form-field ${className}`}>
      <span className="field-label">{label}</span>
      {children}
      {error && <span className="field-error" role="alert">{error}</span>}
    </label>
  )
}

function inputProps(name, value, onChange, type = 'text') {
  return {
    id: name,
    name,
    type,
    value: value ?? '',
    onChange,
  }
}

export default function JobFormModal({
  job,
  initialStatus,
  resumeSuggestions,
  onClose,
  onSave,
}) {
  const [values, setValues] = useState(() =>
    job ? { ...EMPTY_JOB, ...job } : { ...EMPTY_JOB, status: initialStatus },
  )
  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function updateRound(index, field, value) {
    setValues((current) => ({
      ...current,
      interviewRounds: current.interviewRounds.map((round, roundIndex) =>
        roundIndex === index ? { ...round, [field]: value } : round,
      ),
    }))
  }

  function addRound() {
    setValues((current) => ({
      ...current,
      interviewRounds: [
        ...current.interviewRounds,
        { name: '', date: '', result: '', questionsAsked: '' },
      ],
    }))
  }

  function removeRound(index) {
    setValues((current) => ({
      ...current,
      interviewRounds: current.interviewRounds.filter(
        (_, roundIndex) => roundIndex !== index,
      ),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSaving(true)
    const result = await onSave(values)
    setIsSaving(false)

    if (result?.errors) setErrors(result.errors)
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section
        className="job-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-form-title"
        data-testid="job-form"
      >
        <header className="modal-header">
          <div>
            <p className="eyebrow">{job ? 'Update your pipeline' : 'Add to your pipeline'}</p>
            <h2 id="job-form-title">{job ? 'Edit job' : 'Add a job'}</h2>
          </div>
          <button type="button" className="icon-button" aria-label="Close form" onClick={onClose}>
            ×
          </button>
        </header>

        <form className="job-form" noValidate onSubmit={handleSubmit}>
          <div className="form-grid">
            <Field label="Company *" error={errors.company}>
              <input
                autoFocus
                autoComplete="organization"
                {...inputProps('company', values.company, handleChange)}
                placeholder="Company name"
                required
              />
            </Field>
            <Field label="Job title *" error={errors.role}>
              <input
                autoComplete="organization-title"
                {...inputProps('role', values.role, handleChange)}
                placeholder="Role or position"
                required
              />
            </Field>
            <Field label="Job posting URL" error={errors.jobUrl}>
              <input
                {...inputProps('jobUrl', values.jobUrl, handleChange, 'url')}
                placeholder="https://"
                inputMode="url"
              />
            </Field>
            <Field label="Source" error={errors.source}>
              <select {...inputProps('source', values.source, handleChange)}>
                {SOURCES.map((source) => <option key={source}>{source}</option>)}
              </select>
            </Field>
            <Field label="Resume used">
              <input
                list="resume-suggestions"
                {...inputProps('resumeName', values.resumeName, handleChange)}
                placeholder="Resume version"
              />
              <datalist id="resume-suggestions">
                {resumeSuggestions.map((resume) => <option key={resume} value={resume} />)}
              </datalist>
            </Field>
            <Field label="Status">
              <select {...inputProps('status', values.status, handleChange)}>
                {STATUSES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            </Field>
            <Field label="Date applied">
              <input {...inputProps('dateApplied', values.dateApplied, handleChange, 'date')} />
              <span className="field-hint">Set automatically when this job first enters an active stage.</span>
            </Field>
            <Field label="Priority">
              <select {...inputProps('priority', values.priority, handleChange)}>
                {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
              </select>
            </Field>
            <Field label="Location">
              <input {...inputProps('location', values.location, handleChange)} placeholder="City, region, or country" />
            </Field>
            <Field label="Work mode" error={errors.workMode}>
              <select {...inputProps('workMode', values.workMode, handleChange)}>
                <option value="">Not specified</option>
                {WORK_MODES.map((mode) => <option key={mode}>{mode}</option>)}
              </select>
            </Field>
            <Field label="Salary range">
              <input {...inputProps('salaryRange', values.salaryRange, handleChange)} placeholder="Optional range" />
            </Field>
            <Field label="Next action">
              <input {...inputProps('nextAction', values.nextAction, handleChange)} placeholder="What should happen next?" />
            </Field>
            <Field label="Action due date">
              <input {...inputProps('nextActionDueDate', values.nextActionDueDate, handleChange, 'date')} />
            </Field>
            <Field label="Contact name">
              <input autoComplete="name" {...inputProps('contactName', values.contactName, handleChange)} />
            </Field>
            <Field label="Contact email" error={errors.contactEmail}>
              <input autoComplete="email" {...inputProps('contactEmail', values.contactEmail, handleChange, 'email')} />
            </Field>
            <Field label="Contact phone">
              <input autoComplete="tel" {...inputProps('contactPhone', values.contactPhone, handleChange, 'tel')} />
            </Field>
            <Field label="Job description" className="field-span">
              <textarea
                id="jobDescription"
                name="jobDescription"
                value={values.jobDescription}
                onChange={handleChange}
                rows="4"
                placeholder="Paste the role description if you want to keep a copy."
              />
            </Field>
            <Field label="Notes" className="field-span">
              <textarea
                id="notes"
                name="notes"
                value={values.notes}
                onChange={handleChange}
                rows="3"
                placeholder="Private notes for this application"
              />
            </Field>
          </div>

          <section className="rounds-section" aria-labelledby="rounds-heading">
            <div className="rounds-heading">
              <div>
                <h3 id="rounds-heading">Interview rounds</h3>
                <p>Add interview stages and notes when they happen.</p>
              </div>
              <button type="button" className="secondary-button" onClick={addRound}>
                Add round
              </button>
            </div>
            {values.interviewRounds.map((round, index) => (
              <div className="round-card" key={round.id || index}>
                <div className="round-card-header">
                  <strong>Round {index + 1}</strong>
                  <button
                    type="button"
                    className="text-button text-button-danger"
                    onClick={() => removeRound(index)}
                    aria-label={`Remove interview round ${index + 1}`}
                  >
                    Remove
                  </button>
                </div>
                <div className="form-grid round-grid">
                  <Field label="Round name">
                    <input value={round.name} onChange={(event) => updateRound(index, 'name', event.target.value)} placeholder="Interview stage" />
                  </Field>
                  <Field label="Date">
                    <input type="date" value={round.date} onChange={(event) => updateRound(index, 'date', event.target.value)} />
                  </Field>
                  <Field label="Result">
                    <input value={round.result} onChange={(event) => updateRound(index, 'result', event.target.value)} placeholder="Optional result" />
                  </Field>
                  <Field label="Questions asked" className="field-span">
                    <textarea rows="2" value={round.questionsAsked} onChange={(event) => updateRound(index, 'questionsAsked', event.target.value)} />
                  </Field>
                </div>
              </div>
            ))}
          </section>

          <footer className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button" disabled={isSaving}>
              {isSaving ? 'Saving…' : job ? 'Save changes' : 'Add job'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

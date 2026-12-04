import { useEffect, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import ConfirmDialog from './components/ConfirmDialog'
import JobFormModal from './components/JobFormModal'
import KanbanColumn from './components/KanbanColumn'
import { STATUSES, getStatusLabel } from './domain/constants'
import { compareJobsByPosition, createJob, moveJob, updateJob } from './domain/jobs'
import { useJobs } from './hooks/useJobs'
import './App.css'

const UNDO_WINDOW_MS = 8_000

function DragPreview({ job }) {
  if (!job) return null

  return (
    <div className="drag-preview">
      <strong>{job.company}</strong>
      <span>{job.role}</span>
    </div>
  )
}

function App() {
  const { jobs, isLoading, loadError, save, saveMany, remove, restore } = useJobs()
  const [formOpen, setFormOpen] = useState(false)
  const [editingJob, setEditingJob] = useState(null)
  const [initialStatus, setInitialStatus] = useState('wishlist')
  const [deleteCandidate, setDeleteCandidate] = useState(null)
  const [undoJob, setUndoJob] = useState(null)
  const [activeJobId, setActiveJobId] = useState(null)
  const [notice, setNotice] = useState(null)
  const undoTimerRef = useRef(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 7 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const jobsByStatus = useMemo(() => {
    const groups = Object.fromEntries(STATUSES.map(({ id }) => [id, []]))
    jobs.forEach((job) => {
      if (groups[job.status]) groups[job.status].push(job)
    })
    Object.values(groups).forEach((group) => group.sort(compareJobsByPosition))
    return groups
  }, [jobs])

  const activeJob = jobs.find((job) => job.id === activeJobId) ?? null
  const resumeSuggestions = [...new Set(jobs.map((job) => job.resumeName).filter(Boolean))]

  useEffect(() => () => window.clearTimeout(undoTimerRef.current), [])

  function showNotice(message, type = 'success') {
    setNotice({ message, type })
  }

  function openAddForm(status = 'wishlist') {
    setEditingJob(null)
    setInitialStatus(status)
    setFormOpen(true)
  }

  function openEditForm(job) {
    setEditingJob(job)
    setInitialStatus(job.status)
    setFormOpen(true)
  }

  async function handleSave(draft) {
    try {
      const savedJob = editingJob
        ? updateJob(editingJob, draft)
        : createJob({
            ...draft,
            position: jobsByStatus[draft.status]?.length ?? 0,
          })
      await save(savedJob)
      setFormOpen(false)
      setEditingJob(null)
      showNotice(editingJob ? 'Job details updated.' : 'Job added to your board.')
      return { ok: true }
    } catch (error) {
      if (error.validationErrors) return { errors: error.validationErrors }
      showNotice(`Could not save this job: ${error.message}`, 'error')
      return { ok: false }
    }
  }

  async function handleMove(job, nextStatus) {
    if (job.status === nextStatus) return

    try {
      const movedJob = moveJob(job, nextStatus)
      movedJob.position = jobsByStatus[nextStatus]?.length ?? 0
      await save(movedJob)
      showNotice(`Moved to ${getStatusLabel(nextStatus)}.`)
    } catch (error) {
      showNotice(`Could not move this job: ${error.message}`, 'error')
    }
  }

  function handleDragStart(event) {
    setActiveJobId(String(event.active.id))
  }

  async function handleDragEnd(event) {
    setActiveJobId(null)
    const { active, over } = event
    if (!over) return

    const sourceJob = jobs.find((job) => job.id === String(active.id))
    if (!sourceJob) return

    const overId = String(over.id)
    const overJob = jobs.find((job) => job.id === overId)
    const targetStatus = overId.startsWith('column:')
      ? overId.slice('column:'.length)
      : overJob?.status

    if (!targetStatus || !STATUSES.some((status) => status.id === targetStatus)) return

    if (sourceJob.status !== targetStatus) {
      try {
        const movedJob = moveJob(sourceJob, targetStatus)
        movedJob.position = jobsByStatus[targetStatus]?.length ?? 0
        await save(movedJob)
        showNotice(`Moved to ${getStatusLabel(targetStatus)}.`)
      } catch (error) {
        showNotice(`Could not move this job: ${error.message}`, 'error')
      }
      return
    }

    if (overJob && sourceJob.id !== overJob.id) {
      const columnJobs = jobsByStatus[targetStatus]
      const oldIndex = columnJobs.findIndex((job) => job.id === sourceJob.id)
      const newIndex = columnJobs.findIndex((job) => job.id === overJob.id)
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return

      const reordered = arrayMove(columnJobs, oldIndex, newIndex).map((job, index) => ({
        ...job,
        position: index,
      }))
      try {
        await saveMany(reordered)
      } catch (error) {
        showNotice(`Could not save the new card order: ${error.message}`, 'error')
      }
    }
  }

  async function confirmDelete() {
    const job = deleteCandidate
    if (!job) return

    try {
      await remove(job.id)
      window.clearTimeout(undoTimerRef.current)
      setUndoJob(job)
      setDeleteCandidate(null)
      showNotice(`Deleted ${job.role} at ${job.company}.`)
      undoTimerRef.current = window.setTimeout(() => setUndoJob(null), UNDO_WINDOW_MS)
    } catch (error) {
      showNotice(`Could not delete this job: ${error.message}`, 'error')
    }
  }

  async function undoDelete() {
    if (!undoJob) return
    try {
      await restore(undoJob)
      window.clearTimeout(undoTimerRef.current)
      setUndoJob(null)
      showNotice('Job restored.')
    } catch (error) {
      showNotice(`Could not restore this job: ${error.message}`, 'error')
    }
  }

  const applicationCount = jobs.filter((job) => job.dateApplied).length
  const activeCount = jobs.filter((job) =>
    ['applied', 'follow-up', 'interview', 'offer'].includes(job.status),
  ).length

  return (
    <main className="app-shell min-h-screen bg-slate-50 text-slate-900">
      <header className="app-header flex items-center justify-between">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">PERSONAL WORKSPACE</p>
            <h1>Job Tracker</h1>
          </div>
        </div>
        <div className="header-actions">
          <div className="privacy-note">
            <span className="privacy-icon" aria-hidden="true">◈</span>
            <span>Saved privately in this browser</span>
          </div>
          <button
            type="button"
            className="primary-button add-job-button"
            data-testid="add-job-button"
            onClick={() => openAddForm()}
          >
            <span aria-hidden="true">+</span>
            Add job
          </button>
        </div>
      </header>

      <section className="board-intro" aria-label="Job search overview">
        <div>
          <p className="eyebrow">YOUR PIPELINE</p>
          <h2>Keep every opportunity moving.</h2>
          <p className="intro-copy">
            A clear view of where you’ve been, what’s next, and what deserves your attention.
          </p>
        </div>
        <div className="pipeline-summary">
          <div>
            <span className="summary-number">{jobs.length}</span>
            <span className="summary-label">tracked jobs</span>
          </div>
          <div className="summary-divider" />
          <div>
            <span className="summary-number">{applicationCount}</span>
            <span className="summary-label">applications</span>
          </div>
          <div className="summary-divider" />
          <div>
            <span className="summary-number">{activeCount}</span>
            <span className="summary-label">active</span>
          </div>
        </div>
      </section>

      {loadError && (
        <div className="notice notice-error" role="alert">
          {loadError}
        </div>
      )}
      {notice && (
        <div className={`notice ${notice.type === 'error' ? 'notice-error' : ''}`} role="status">
          <span>{notice.message}</span>
          {undoJob && (
            <button type="button" className="undo-button" onClick={undoDelete}>
              Undo
            </button>
          )}
          <button
            type="button"
            className="notice-dismiss"
            aria-label="Dismiss notification"
            onClick={() => setNotice(null)}
          >
            ×
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="loading-state" role="status">Loading your board…</div>
      ) : (
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveJobId(null)}
        >
          <div className="board-scroll-region">
            <div className="kanban-board" data-testid="kanban-board">
              {STATUSES.map(({ id }) => (
                <KanbanColumn
                  key={id}
                  status={id}
                  jobs={jobsByStatus[id]}
                  onAdd={openAddForm}
                  onEdit={openEditForm}
                  onMove={handleMove}
                  onDelete={setDeleteCandidate}
                />
              ))}
            </div>
          </div>
          <DragOverlay>
            <DragPreview job={activeJob} />
          </DragOverlay>
        </DndContext>
      )}

      <footer className="app-footer">
        <span>Changes save automatically on this device.</span>
        <span>{jobs.length} {jobs.length === 1 ? 'opportunity' : 'opportunities'} in your tracker</span>
      </footer>

      {formOpen && (
        <JobFormModal
          key={editingJob?.id ?? `new-${initialStatus}`}
          job={editingJob}
          initialStatus={initialStatus}
          resumeSuggestions={resumeSuggestions}
          onClose={() => {
            setFormOpen(false)
            setEditingJob(null)
          }}
          onSave={handleSave}
        />
      )}

      <ConfirmDialog
        job={deleteCandidate}
        onCancel={() => setDeleteCandidate(null)}
        onConfirm={confirmDelete}
      />
    </main>
  )
}

export default App

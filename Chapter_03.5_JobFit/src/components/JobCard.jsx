import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { daysSince, getSafeJobUrl } from '../domain/jobs'

function PriorityBadge({ priority }) {
  return <span className={`priority-badge priority-${priority.toLowerCase()}`}>{priority}</span>
}

export default function JobCard({ job, onEdit, onMove, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: job.id })
  const safeUrl = getSafeJobUrl(job.jobUrl)
  const days = daysSince(job.dateApplied || job.createdAt)
  const elapsedLabel = job.dateApplied ? 'since applied' : 'since saved'

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`job-card ${isDragging ? 'job-card-dragging' : ''}`}
      data-testid="job-card"
      data-job-id={job.id}
    >
      <div className="job-card-topline">
        <PriorityBadge priority={job.priority} />
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="drag-handle"
          aria-label={`Drag ${job.role} at ${job.company}`}
          title="Drag to move"
          {...attributes}
          {...listeners}
        >
          <span aria-hidden="true">⠿</span>
        </button>
      </div>

      <h3 className="job-card-company">{job.company}</h3>
      <p className="job-card-role">{job.role}</p>

      {job.resumeName && <span className="resume-tag">{job.resumeName}</span>}

      <div className="job-card-meta">
        <span>{job.source}</span>
        {job.location && <span>{job.location}</span>}
        {job.workMode && <span>{job.workMode}</span>}
      </div>

      {safeUrl && (
        <a
          className="job-link"
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open job posting <span aria-hidden="true">↗</span>
        </a>
      )}

      <p className="elapsed-label">
        {days === null ? 'Date not set' : `${days} ${days === 1 ? 'day' : 'days'} ${elapsedLabel}`}
      </p>

      <label className="move-control">
        <span>Move to</span>
        <select
          aria-label={`Move ${job.role} at ${job.company} to`}
          data-testid="move-to"
          value={job.status}
          onChange={(event) => onMove(job, event.target.value)}
        >
          <option value="wishlist">Wishlist</option>
          <option value="applied">Applied</option>
          <option value="follow-up">Follow-up</option>
          <option value="interview">Interview</option>
          <option value="offer">Offer</option>
          <option value="rejected">Rejected</option>
          <option value="ghosted-withdrawn">Ghosted / Withdrawn</option>
        </select>
      </label>

      <div className="job-card-actions">
        <button
          type="button"
          className="text-button"
          aria-label={`Edit ${job.role} at ${job.company}`}
          onClick={() => onEdit(job)}
        >
          Edit
        </button>
        <button
          type="button"
          className="text-button text-button-danger"
          aria-label={`Delete ${job.role} at ${job.company}`}
          onClick={() => onDelete(job)}
        >
          Delete
        </button>
      </div>
    </article>
  )
}

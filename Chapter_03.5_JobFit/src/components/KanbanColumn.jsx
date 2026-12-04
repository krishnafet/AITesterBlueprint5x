import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { STATUSES } from '../domain/constants'
import JobCard from './JobCard'

export default function KanbanColumn({
  status,
  jobs,
  onAdd,
  onEdit,
  onMove,
  onDelete,
}) {
  const statusDetails = STATUSES.find((item) => item.id === status)
  const { isOver, setNodeRef } = useDroppable({ id: `column:${status}` })

  return (
    <section
      ref={setNodeRef}
      className={`kanban-column accent-${statusDetails.accent} ${isOver ? 'column-over' : ''}`}
      aria-labelledby={`column-title-${status}`}
      data-testid={`column-${status}`}
    >
      <header className="column-header">
        <div className="column-title-wrap">
          <span className={`status-dot status-dot-${statusDetails.accent}`} aria-hidden="true" />
          <h2 id={`column-title-${status}`}>{statusDetails.label}</h2>
          <span className="column-count" aria-label={`${jobs.length} jobs`}>
            {jobs.length}
          </span>
        </div>
        <button
          type="button"
          className="column-add-button"
          aria-label={`Add job to ${statusDetails.label}`}
          onClick={() => onAdd(status)}
        >
          +
        </button>
      </header>

      <SortableContext
        items={jobs.map((job) => job.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="column-cards">
          {jobs.length === 0 ? (
            <div className="column-empty">Drop a job here</div>
          ) : (
            jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onEdit={onEdit}
                onMove={onMove}
                onDelete={onDelete}
              />
            ))
          )}
        </div>
      </SortableContext>
    </section>
  )
}

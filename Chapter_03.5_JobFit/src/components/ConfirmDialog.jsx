export default function ConfirmDialog({ job, onCancel, onConfirm }) {
  if (!job) return null

  return (
    <div className="modal-backdrop">
      <section
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        aria-describedby="delete-description"
      >
        <div className="confirm-icon" aria-hidden="true">!</div>
        <h2 id="delete-title">Delete this job?</h2>
        <p id="delete-description">
          {job.role} at {job.company} will be removed from this board. You can undo this for a short time.
        </p>
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
          <button type="button" className="danger-button" onClick={onConfirm}>Delete job</button>
        </div>
      </section>
    </div>
  )
}

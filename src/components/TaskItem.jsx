import { useState } from 'react'
import { PencilIcon, TrashIcon, CheckIcon } from './Icons'

export default function TaskItem({ task, onToggle, onSave, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.text)

  async function submit(e) {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    if (text !== task.text) await onSave(task.id, text)
    setEditing(false)
  }

  return (
    <li className={`task ${task.is_done ? 'is-done' : ''}`}>
      <button type="button" role="checkbox" aria-checked={task.is_done}
        className={`check ${task.is_done ? 'checked' : ''}`}
        aria-label={`Mark "${task.text}" as ${task.is_done ? 'not done' : 'done'}`}
        onClick={() => onToggle(task)}>
        {task.is_done && <CheckIcon />}
      </button>

      {editing ? (
        <form className="task-edit" onSubmit={submit}>
          <input value={draft} autoFocus aria-label="Edit task" maxLength={500}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setEditing(false)} />
          <button className="btn btn-primary btn-sm">Save</button>
          <button type="button" className="btn btn-ghost btn-sm"
            onClick={() => setEditing(false)}>Cancel</button>
        </form>
      ) : (
        <>
          <span className="task-text">{task.text}</span>
          <div className="task-actions">
            <button type="button" className="icon-btn" aria-label={`Edit "${task.text}"`}
              onClick={() => { setDraft(task.text); setEditing(true) }}>
              <PencilIcon />
            </button>
            <button type="button" className="icon-btn danger" aria-label={`Delete "${task.text}"`}
              onClick={() => onDelete(task)}>
              <TrashIcon />
            </button>
          </div>
        </>
      )}
    </li>
  )
}
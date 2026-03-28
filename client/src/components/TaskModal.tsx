import { useEffect, useRef, useState } from 'react'
import { useCreateTask, useUpdateTask, useDeleteTask } from '../api/tasks'
import { useUsers } from '../api/users'
import { useLabels, useCreateLabel } from '../api/labels'
import type { Task, CreateTaskInput, UpdateTaskInput } from '../types'

interface TaskModalProps {
  onClose: () => void
  task?: Task
}

const STATUS_OPTIONS: { value: Task['status']; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review', label: 'In Review' },
  { value: 'done', label: 'Done' },
]

const PRIORITY_OPTIONS: { value: Task['priority']; label: string }[] = [
  { value: 'urgent', label: 'Urgent' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

const LABEL_PALETTE = [
  '#6366f1', '#ec4899', '#f59e0b', '#10b981',
  '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6',
]

const PRIORITY_COLORS: Record<Task['priority'], string> = {
  urgent: '#ef4444',
  high: '#f97316',
  medium: '#3b82f6',
  low: '#9ca3af',
}

export function TaskModal({ onClose, task }: TaskModalProps) {
  const isEdit = !!task

  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<Task['status']>(task?.status ?? 'todo')
  const [priority, setPriority] = useState<Task['priority']>(task?.priority ?? 'medium')
  const [assigneeId, setAssigneeId] = useState<number | null>(task?.assignee_id ?? null)
  const [selectedLabelIds, setSelectedLabelIds] = useState<number[]>(
    task?.labels.map((l) => l.id) ?? []
  )
  const [titleError, setTitleError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [newLabelInput, setNewLabelInput] = useState('')

  const titleRef = useRef<HTMLInputElement>(null)
  const { data: users = [] } = useUsers()
  const { data: labels = [] } = useLabels()
  const createTask = useCreateTask()
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()
  const createLabel = useCreateLabel()

  useEffect(() => {
    titleRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  async function handleNewLabelKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const name = newLabelInput.trim()
    if (!name) return
    const color = LABEL_PALETTE[labels.length % LABEL_PALETTE.length]
    const created = await createLabel.mutateAsync({ name, color })
    setSelectedLabelIds((prev) => [...prev, created.id])
    setNewLabelInput('')
  }

  function toggleLabel(id: number) {
    setSelectedLabelIds((prev) =>
      prev.includes(id) ? prev.filter((l) => l !== id) : [...prev, id]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setTitleError('Title is required')
      titleRef.current?.focus()
      return
    }

    if (isEdit && task) {
      const input: UpdateTaskInput = {
        title: title.trim(),
        description: description.trim() || null,
        status,
        priority,
        assignee_id: assigneeId,
        label_ids: selectedLabelIds,
      }
      await updateTask.mutateAsync({ id: task.id, input })
    } else {
      const input: CreateTaskInput = {
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        assignee_id: assigneeId,
        label_ids: selectedLabelIds,
      }
      await createTask.mutateAsync(input)
    }
    onClose()
  }

  async function handleDelete() {
    if (!task) return
    await deleteTask.mutateAsync(task.id)
    onClose()
  }

  const isPending = createTask.isPending || updateTask.isPending || deleteTask.isPending || createLabel.isPending

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        style={{
          background: 'var(--color-surface)',
          borderRadius: '8px',
          padding: '24px',
          width: '480px',
          maxWidth: '95vw',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
          }}
        >
          <h2 style={{ fontSize: '16px', fontWeight: 600 }}>
            {isEdit ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '20px',
              color: 'var(--color-text-muted)',
              lineHeight: 1,
              padding: '2px 6px',
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <Field label="Title" required>
            <input
              ref={titleRef}
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (e.target.value.trim()) setTitleError('')
              }}
              placeholder="Task title"
              style={inputStyle(!!titleError)}
            />
            {titleError && (
              <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                {titleError}
              </span>
            )}
          </Field>

          <Field label="Description">
            <textarea
              value={description ?? ''}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              rows={3}
              style={{ ...inputStyle(false), resize: 'vertical' }}
            />
          </Field>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Field label="Status">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Task['status'])}
                style={inputStyle(false)}
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>

            <Field label="Priority">
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {PRIORITY_OPTIONS.map((o) => {
                  const color = PRIORITY_COLORS[o.value]
                  const selected = priority === o.value
                  return (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => setPriority(o.value)}
                      style={{
                        background: selected ? color : 'transparent',
                        color: selected ? '#fff' : color,
                        border: `2px solid ${color}`,
                        borderRadius: '6px',
                        padding: '4px 10px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        flex: 1,
                        textAlign: 'center',
                      }}
                    >
                      {o.label}
                    </button>
                  )
                })}
              </div>
            </Field>
          </div>

          <Field label="Assignee">
            <select
              value={assigneeId ?? ''}
              onChange={(e) => setAssigneeId(e.target.value ? Number(e.target.value) : null)}
              style={inputStyle(false)}
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </Field>

          <Field label="Labels">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', minHeight: '32px' }}>
              {labels.map((l) => {
                const selected = selectedLabelIds.includes(l.id)
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => toggleLabel(l.id)}
                    style={{
                      background: selected ? l.color : 'transparent',
                      color: selected ? '#fff' : 'var(--color-text)',
                      border: `2px solid ${l.color}`,
                      borderRadius: '12px',
                      padding: '2px 10px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      fontWeight: selected ? 600 : 400,
                    }}
                  >
                    {l.name}
                  </button>
                )
              })}
            </div>
            <input
              type="text"
              value={newLabelInput}
              onChange={(e) => setNewLabelInput(e.target.value)}
              onKeyDown={handleNewLabelKeyDown}
              placeholder="Type a label name and press Enter to create"
              style={{ ...inputStyle(false), marginTop: '6px', fontSize: '12px' }}
            />
          </Field>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
            {isEdit && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {confirmDelete ? (
                  <>
                    <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                      Are you sure you want to delete this task?
                    </span>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={isPending}
                      style={{ ...deleteBtnStyle, opacity: isPending ? 0.6 : 1 }}
                    >
                      {deleteTask.isPending ? 'Deleting…' : 'Yes, delete'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      style={secondaryBtnStyle}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    style={deleteBtnStyle}
                  >
                    Delete
                  </button>
                )}
              </div>
            )}
            <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
              <button type="button" onClick={onClose} style={secondaryBtnStyle}>
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                style={primaryBtnStyle}
              >
                {isPending && !deleteTask.isPending ? (isEdit ? 'Saving…' : 'Creating…') : (isEdit ? 'Save Task' : 'Create Task')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, marginBottom: '4px', color: 'var(--color-text-muted)' }}>
        {label}{required && <span style={{ color: '#ef4444', marginLeft: '2px' }}>*</span>}
      </label>
      {children}
    </div>
  )
}

function inputStyle(error: boolean): React.CSSProperties {
  return {
    width: '100%',
    padding: '7px 10px',
    border: `1px solid ${error ? '#ef4444' : 'var(--color-border)'}`,
    borderRadius: '6px',
    fontSize: '14px',
    outline: 'none',
    background: 'var(--color-surface)',
    color: 'var(--color-text)',
    fontFamily: 'inherit',
  }
}

const primaryBtnStyle: React.CSSProperties = {
  background: 'var(--color-accent)',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  padding: '8px 18px',
  fontSize: '14px',
  fontWeight: 500,
  cursor: 'pointer',
}

const deleteBtnStyle: React.CSSProperties = {
  background: 'transparent',
  color: '#ef4444',
  border: '1px solid #ef4444',
  borderRadius: '6px',
  padding: '8px 18px',
  fontSize: '14px',
  cursor: 'pointer',
}

const secondaryBtnStyle: React.CSSProperties = {
  background: 'transparent',
  color: 'var(--color-text)',
  border: '1px solid var(--color-border)',
  borderRadius: '6px',
  padding: '8px 18px',
  fontSize: '14px',
  cursor: 'pointer',
}

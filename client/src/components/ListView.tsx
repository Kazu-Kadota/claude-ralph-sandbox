import { useState } from 'react'
import type { Task } from '../types'
import { TaskModal } from './TaskModal'

type SortField = 'title' | 'status' | 'priority' | 'labels' | 'assignee' | 'updated_at'
type SortDir = 'asc' | 'desc'

const PRIORITY_ORDER: Record<Task['priority'], number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
}

const STATUS_ORDER: Record<Task['status'], number> = {
  todo: 0,
  in_progress: 1,
  in_review: 2,
  done: 3,
}

const STATUS_LABELS: Record<Task['status'], string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  in_review: 'In Review',
  done: 'Done',
}

const PRIORITY_COLORS: Record<Task['priority'], string> = {
  urgent: '#ef4444',
  high: '#f97316',
  medium: '#3b82f6',
  low: '#9ca3af',
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function sortTasks(tasks: Task[], field: SortField, dir: SortDir): Task[] {
  const sorted = [...tasks].sort((a, b) => {
    let cmp = 0
    switch (field) {
      case 'title':
        cmp = a.title.localeCompare(b.title)
        break
      case 'status':
        cmp = STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
        break
      case 'priority':
        cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
        break
      case 'labels':
        cmp = (a.labels[0]?.name ?? '').localeCompare(b.labels[0]?.name ?? '')
        break
      case 'assignee':
        cmp = (a.assignee?.name ?? '').localeCompare(b.assignee?.name ?? '')
        break
      case 'updated_at':
        cmp = new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime()
        break
    }
    return dir === 'asc' ? cmp : -cmp
  })
  return sorted
}

interface ColHeader {
  field: SortField
  label: string
}

const COLUMNS: ColHeader[] = [
  { field: 'title', label: 'Title' },
  { field: 'status', label: 'Status' },
  { field: 'priority', label: 'Priority' },
  { field: 'labels', label: 'Labels' },
  { field: 'assignee', label: 'Assignee' },
  { field: 'updated_at', label: 'Updated' },
]

interface ListViewProps {
  tasks: Task[]
}

export function ListView({ tasks }: ListViewProps) {
  const [sortField, setSortField] = useState<SortField>('updated_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [editTask, setEditTask] = useState<Task | null>(null)

  function handleHeaderClick(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  const sorted = sortTasks(tasks, sortField, sortDir)

  return (
    <>
      <div style={{ padding: '24px', overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '14px',
            background: 'var(--color-surface)',
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          }}
        >
          <thead>
            <tr style={{ background: 'var(--color-bg)', borderBottom: '2px solid var(--color-border)' }}>
              {COLUMNS.map((col) => {
                const isActive = sortField === col.field
                return (
                  <th
                    key={col.field}
                    onClick={() => handleHeaderClick(col.field)}
                    style={{
                      padding: '10px 14px',
                      textAlign: 'left',
                      fontWeight: 600,
                      fontSize: '12px',
                      color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)',
                      cursor: 'pointer',
                      userSelect: 'none',
                      whiteSpace: 'nowrap',
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {col.label}
                    {isActive && (
                      <span style={{ marginLeft: '4px' }}>
                        {sortDir === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td
                  colSpan={COLUMNS.length}
                  style={{
                    padding: '40px',
                    textAlign: 'center',
                    color: 'var(--color-text-muted)',
                    fontSize: '14px',
                  }}
                >
                  No tasks here
                </td>
              </tr>
            ) : (
              sorted.map((task, i) => (
                <tr
                  key={task.id}
                  onClick={() => setEditTask(task)}
                  style={{
                    borderBottom: i < sorted.length - 1 ? '1px solid var(--color-border)' : 'none',
                    cursor: 'pointer',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={(e) => {
                    ;(e.currentTarget as HTMLTableRowElement).style.background = '#f0f0ff'
                  }}
                  onMouseLeave={(e) => {
                    ;(e.currentTarget as HTMLTableRowElement).style.background = ''
                  }}
                >
                  {/* Title */}
                  <td style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--color-text)' }}>
                    {task.title}
                  </td>

                  {/* Status */}
                  <td style={{ padding: '12px 14px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                    {STATUS_LABELS[task.status]}
                  </td>

                  {/* Priority */}
                  <td style={{ padding: '12px 14px' }}>
                    <span
                      style={{
                        background: PRIORITY_COLORS[task.priority],
                        color: '#fff',
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: '4px',
                        textTransform: 'capitalize',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {task.priority}
                    </span>
                  </td>

                  {/* Labels */}
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {task.labels.map((label) => (
                        <span
                          key={label.id}
                          style={{
                            background: label.color + '33',
                            color: label.color,
                            border: `1px solid ${label.color}`,
                            fontSize: '11px',
                            padding: '1px 6px',
                            borderRadius: '4px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {label.name}
                        </span>
                      ))}
                    </div>
                  </td>

                  {/* Assignee */}
                  <td style={{ padding: '12px 14px' }}>
                    {task.assignee ? (
                      <span
                        style={{
                          background: 'var(--color-accent)',
                          color: '#fff',
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '11px',
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                        title={task.assignee.name}
                      >
                        {getInitials(task.assignee.name)}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--color-text-muted)', fontSize: '12px' }}>—</span>
                    )}
                  </td>

                  {/* Updated */}
                  <td style={{ padding: '12px 14px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', fontSize: '13px' }}>
                    {formatDate(task.updated_at)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editTask && (
        <TaskModal task={editTask} onClose={() => setEditTask(null)} />
      )}
    </>
  )
}

import type { Task, Label } from '../types'

export interface Filters {
  status: Task['status'] | ''
  priority: Task['priority'] | ''
  labelId: string
}

interface FilterBarProps {
  filters: Filters
  labels: Label[]
  onChange: (filters: Filters) => void
}

const STATUS_OPTIONS: { value: Task['status'] | ''; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review', label: 'In Review' },
  { value: 'done', label: 'Done' },
]

const PRIORITY_OPTIONS: { value: Task['priority'] | ''; label: string }[] = [
  { value: '', label: 'All Priorities' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

const selectStyle: React.CSSProperties = {
  padding: '6px 10px',
  borderRadius: '6px',
  border: '1px solid var(--color-border)',
  fontSize: '13px',
  background: '#fff',
  color: 'var(--color-text)',
  cursor: 'pointer',
}

const clearBtnStyle: React.CSSProperties = {
  padding: '6px 12px',
  borderRadius: '6px',
  border: '1px solid var(--color-border)',
  background: 'transparent',
  fontSize: '13px',
  color: 'var(--color-text-muted)',
  cursor: 'pointer',
  marginLeft: '4px',
}

export function FilterBar({ filters, labels, onChange }: FilterBarProps) {
  const hasActiveFilters =
    filters.status !== '' || filters.priority !== '' || filters.labelId !== ''

  const activeChips: {
    key: keyof Filters
    label: string
    color?: string
  }[] = []

  if (filters.status) {
    activeChips.push({
      key: 'status',
      label:
        STATUS_OPTIONS.find((o) => o.value === filters.status)?.label ||
        filters.status,
    })
  }
  if (filters.priority) {
    activeChips.push({
      key: 'priority',
      label:
        PRIORITY_OPTIONS.find((o) => o.value === filters.priority)?.label ||
        filters.priority,
    })
  }
  if (filters.labelId) {
    const lbl = labels.find((l) => String(l.id) === filters.labelId)
    if (lbl) {
      activeChips.push({ key: 'labelId', label: lbl.name, color: lbl.color })
    }
  }

  return (
    <div
      style={{
        padding: '12px 16px',
        borderBottom: '1px solid var(--color-border)',
        background: '#fff',
      }}
    >
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
        <select
          value={filters.status}
          onChange={(e) =>
            onChange({ ...filters, status: e.target.value as Task['status'] | '' })
          }
          style={selectStyle}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          value={filters.priority}
          onChange={(e) =>
            onChange({ ...filters, priority: e.target.value as Task['priority'] | '' })
          }
          style={selectStyle}
        >
          {PRIORITY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          value={filters.labelId}
          onChange={(e) => onChange({ ...filters, labelId: e.target.value })}
          style={selectStyle}
        >
          <option value="">All Labels</option>
          {labels.map((l) => (
            <option key={l.id} value={String(l.id)}>
              {l.name}
            </option>
          ))}
        </select>
        {hasActiveFilters && (
          <button
            onClick={() => onChange({ status: '', priority: '', labelId: '' })}
            style={clearBtnStyle}
          >
            Clear all
          </button>
        )}
      </div>
      {activeChips.length > 0 && (
        <div
          style={{
            display: 'flex',
            gap: '6px',
            marginTop: '8px',
            flexWrap: 'wrap',
          }}
        >
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px 2px 6px',
                borderRadius: '12px',
                fontSize: '12px',
                background: chip.color ? chip.color + '22' : '#e0e7ff',
                color: chip.color ? chip.color : 'var(--color-accent)',
                border: `1px solid ${chip.color || 'var(--color-accent)'}`,
              }}
            >
              {chip.color && (
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: chip.color,
                    display: 'inline-block',
                    flexShrink: 0,
                  }}
                />
              )}
              {chip.label}
              <button
                onClick={() => onChange({ ...filters, [chip.key]: '' })}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0 0 0 2px',
                  fontSize: '14px',
                  lineHeight: 1,
                  color: 'inherit',
                  opacity: 0.7,
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

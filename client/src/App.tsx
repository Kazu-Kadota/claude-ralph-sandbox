import { useState } from 'react'
import { Layout } from './components/Layout'
import { TaskModal } from './components/TaskModal'
import { KanbanBoard } from './components/KanbanBoard'
import { ListView } from './components/ListView'
import { FilterBar } from './components/FilterBar'
import type { Filters } from './components/FilterBar'
import { useTasks } from './api/tasks'
import { useLabels } from './api/labels'

type View = 'board' | 'list'

function readFiltersFromUrl(): Filters {
  const params = new URLSearchParams(window.location.search)
  return {
    status: (params.get('status') as Filters['status']) || '',
    priority: (params.get('priority') as Filters['priority']) || '',
    labelId: params.get('label') || '',
  }
}

function writeFiltersToUrl(filters: Filters) {
  const params = new URLSearchParams()
  if (filters.status) params.set('status', filters.status)
  if (filters.priority) params.set('priority', filters.priority)
  if (filters.labelId) params.set('label', filters.labelId)
  const search = params.toString()
  const newUrl = search ? `${window.location.pathname}?${search}` : window.location.pathname
  window.history.pushState({}, '', newUrl)
}

export function App() {
  const [showModal, setShowModal] = useState(false)
  const [view, setView] = useState<View>(() => {
    const saved = localStorage.getItem('taskboard_view')
    return saved === 'list' ? 'list' : 'board'
  })
  const [filters, setFilters] = useState<Filters>(readFiltersFromUrl)
  const { data: tasks = [] } = useTasks()
  const { data: labels = [] } = useLabels()

  function handleFiltersChange(newFilters: Filters) {
    setFilters(newFilters)
    writeFiltersToUrl(newFilters)
  }

  const filteredTasks = tasks.filter((task) => {
    if (filters.status && task.status !== filters.status) return false
    if (filters.priority && task.priority !== filters.priority) return false
    if (filters.labelId && !task.labels.some((l) => String(l.id) === filters.labelId)) return false
    return true
  })

  return (
    <Layout
      toolbar={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => { setView('board'); localStorage.setItem('taskboard_view', 'board') }}
            title="Board view"
            style={{
              background: view === 'board' ? 'var(--color-accent)' : 'transparent',
              color: view === 'board' ? '#fff' : 'var(--color-text-muted)',
              border: `1px solid ${view === 'board' ? 'var(--color-accent)' : 'var(--color-border)'}`,
              borderRadius: '6px',
              padding: '6px 10px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            ⊞
          </button>
          <button
            onClick={() => { setView('list'); localStorage.setItem('taskboard_view', 'list') }}
            title="List view"
            style={{
              background: view === 'list' ? 'var(--color-accent)' : 'transparent',
              color: view === 'list' ? '#fff' : 'var(--color-text-muted)',
              border: `1px solid ${view === 'list' ? 'var(--color-accent)' : 'var(--color-border)'}`,
              borderRadius: '6px',
              padding: '6px 10px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            ☰
          </button>
          <button
            onClick={() => setShowModal(true)}
            style={{
              background: 'var(--color-accent)',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              padding: '8px 16px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            + New Task
          </button>
        </div>
      }
    >
      <FilterBar filters={filters} labels={labels} onChange={handleFiltersChange} />
      {view === 'board' ? (
        <KanbanBoard tasks={filteredTasks} />
      ) : (
        <ListView tasks={filteredTasks} />
      )}
      {showModal && <TaskModal onClose={() => setShowModal(false)} />}
    </Layout>
  )
}

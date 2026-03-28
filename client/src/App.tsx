import { useState } from 'react'
import { Layout } from './components/Layout'
import { TaskModal } from './components/TaskModal'
import { KanbanBoard } from './components/KanbanBoard'
import { ListView } from './components/ListView'
import { useTasks } from './api/tasks'

type View = 'board' | 'list'

export function App() {
  const [showModal, setShowModal] = useState(false)
  const [view, setView] = useState<View>(() => {
    const saved = localStorage.getItem('taskboard_view')
    return saved === 'list' ? 'list' : 'board'
  })
  const { data: tasks = [] } = useTasks()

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
      {view === 'board' ? (
        <KanbanBoard tasks={tasks} />
      ) : (
        <ListView tasks={tasks} />
      )}
      {showModal && <TaskModal onClose={() => setShowModal(false)} />}
    </Layout>
  )
}

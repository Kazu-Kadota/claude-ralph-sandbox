import { useState } from 'react'
import { Layout } from './components/Layout'
import { TaskModal } from './components/TaskModal'
import { KanbanBoard } from './components/KanbanBoard'
import { useTasks } from './api/tasks'

export function App() {
  const [showModal, setShowModal] = useState(false)
  const { data: tasks = [] } = useTasks()

  return (
    <Layout
      toolbar={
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
      }
    >
      <KanbanBoard tasks={tasks} />
      {showModal && <TaskModal onClose={() => setShowModal(false)} />}
    </Layout>
  )
}

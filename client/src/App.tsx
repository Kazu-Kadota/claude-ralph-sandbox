import { useState } from 'react'
import { Layout } from './components/Layout'
import { TaskModal } from './components/TaskModal'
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
      <div style={{ padding: '24px' }}>
        {tasks.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)' }}>No tasks yet. Create one!</p>
        ) : (
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {tasks.map((task) => (
              <li
                key={task.id}
                style={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '6px',
                  padding: '12px 16px',
                  fontWeight: 500,
                }}
              >
                {task.title}
              </li>
            ))}
          </ul>
        )}
      </div>

      {showModal && <TaskModal onClose={() => setShowModal(false)} />}
    </Layout>
  )
}

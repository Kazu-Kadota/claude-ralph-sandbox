import { useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
} from '@dnd-kit/core'
import { useQueryClient } from '@tanstack/react-query'
import type { Task } from '../types'
import { TASKS_KEY, useUpdateTask } from '../api/tasks'
import { TaskModal } from './TaskModal'

const COLUMNS: { id: Task['status']; label: string }[] = [
  { id: 'todo', label: 'To Do' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'in_review', label: 'In Review' },
  { id: 'done', label: 'Done' },
]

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

interface TaskCardProps {
  task: Task
  isDragging?: boolean
  onEdit?: (task: Task) => void
}

function TaskCard({ task, isDragging, onEdit }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id,
  })

  const style: React.CSSProperties = {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: '6px',
    padding: '10px 12px',
    cursor: isDragging ? 'grabbing' : 'grab',
    opacity: isDragging ? 0.5 : 1,
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    boxShadow: isDragging ? '0 4px 12px rgba(0,0,0,0.15)' : undefined,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={() => onEdit?.(task)}
    >
      <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
        {task.title}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
        <span
          style={{
            background: PRIORITY_COLORS[task.priority],
            color: '#fff',
            fontSize: '11px',
            fontWeight: 600,
            padding: '2px 6px',
            borderRadius: '4px',
            textTransform: 'capitalize',
          }}
        >
          {task.priority}
        </span>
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
            }}
          >
            {label.name}
          </span>
        ))}
        {task.assignee && (
          <span
            style={{
              marginLeft: 'auto',
              background: 'var(--color-accent)',
              color: '#fff',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '10px',
              fontWeight: 700,
              flexShrink: 0,
            }}
            title={task.assignee.name}
          >
            {getInitials(task.assignee.name)}
          </span>
        )}
      </div>
    </div>
  )
}

interface ColumnProps {
  status: Task['status']
  label: string
  tasks: Task[]
  onEditTask: (task: Task) => void
}

function Column({ status, label, tasks, onEditTask }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div
      style={{
        flex: 1,
        minWidth: '220px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <div
        style={{
          fontWeight: 600,
          fontSize: '13px',
          color: 'var(--color-text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '4px',
        }}
      >
        {label}
        <span
          style={{
            marginLeft: '6px',
            background: 'var(--color-border)',
            color: 'var(--color-text-muted)',
            borderRadius: '10px',
            padding: '1px 7px',
            fontSize: '11px',
            fontWeight: 500,
          }}
        >
          {tasks.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        style={{
          flex: 1,
          minHeight: '100px',
          background: isOver ? '#f0f0ff' : 'var(--color-bg)',
          border: `2px dashed ${isOver ? 'var(--color-accent)' : 'var(--color-border)'}`,
          borderRadius: '8px',
          padding: '8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          transition: 'background 0.15s, border-color 0.15s',
        }}
      >
        {tasks.length === 0 ? (
          <p
            style={{
              color: 'var(--color-text-muted)',
              fontSize: '13px',
              textAlign: 'center',
              margin: '16px 0',
            }}
          >
            No tasks here
          </p>
        ) : (
          tasks.map((task) => <TaskCard key={task.id} task={task} onEdit={onEditTask} />)
        )}
      </div>
    </div>
  )
}

interface KanbanBoardProps {
  tasks: Task[]
}

export function KanbanBoard({ tasks }: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [editTask, setEditTask] = useState<Task | null>(null)
  const updateTask = useUpdateTask()
  const qc = useQueryClient()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  )

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id)
    setActiveTask(task ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null)
    const { active, over } = event
    if (!over) return

    const taskId = active.id as number
    const newStatus = over.id as Task['status']
    const task = tasks.find((t) => t.id === taskId)
    if (!task || task.status === newStatus) return

    // Optimistic update
    qc.setQueryData<Task[]>(TASKS_KEY, (old) =>
      old ? old.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)) : old,
    )

    updateTask.mutate({ id: taskId, input: { status: newStatus } })
  }

  const tasksByStatus = COLUMNS.reduce<Record<Task['status'], Task[]>>(
    (acc, col) => {
      acc[col.id] = tasks.filter((t) => t.status === col.id)
      return acc
    },
    { todo: [], in_progress: [], in_review: [], done: [] },
  )

  return (
    <>
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div
          style={{
            display: 'flex',
            gap: '16px',
            padding: '24px',
            overflowX: 'auto',
            alignItems: 'flex-start',
            height: '100%',
          }}
        >
          {COLUMNS.map((col) => (
            <Column
              key={col.id}
              status={col.id}
              label={col.label}
              tasks={tasksByStatus[col.id]}
              onEditTask={setEditTask}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
        </DragOverlay>
      </DndContext>
      {editTask && (
        <TaskModal task={editTask} onClose={() => setEditTask(null)} />
      )}
    </>
  )
}

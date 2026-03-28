export interface Label {
  id: number
  name: string
  color: string
}

export interface User {
  id: number
  name: string
  email: string
}

export interface Task {
  id: number
  title: string
  description: string | null
  status: 'todo' | 'in_progress' | 'in_review' | 'done'
  priority: 'urgent' | 'high' | 'medium' | 'low'
  assignee_id: number | null
  assignee: User | null
  labels: Label[]
  created_at: string
  updated_at: string
}

export interface CreateTaskInput {
  title: string
  description?: string
  status?: Task['status']
  priority?: Task['priority']
  assignee_id?: number | null
  label_ids?: number[]
}

export interface UpdateTaskInput {
  title?: string
  description?: string | null
  status?: Task['status']
  priority?: Task['priority']
  assignee_id?: number | null
  label_ids?: number[]
}

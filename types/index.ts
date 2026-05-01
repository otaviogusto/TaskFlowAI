export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
}

export interface Tag {
  id: string
  user_id: string
  name: string
  color: string
}

export interface TaskTag {
  task_id: string
  tag_id: string
  tags?: Tag
}

export interface Task {
  id: string
  user_id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  ai_score: number | null
  due_date: string | null
  created_at: string
  updated_at: string
  task_tags?: TaskTag[]
}

export interface PriorityResult {
  id: string
  score: number
  reason: string
}

export interface TaskWithTags extends Task {
  task_tags: (TaskTag & { tags: Tag })[]
}

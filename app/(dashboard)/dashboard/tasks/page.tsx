'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { TaskList } from '@/components/tasks/TaskList'
import { TaskFilters, TaskFilterState } from '@/components/tasks/TaskFilters'
import { TaskForm } from '@/components/tasks/TaskForm'
import { Button } from '@/components/ui/Button'
import { Plus, Sparkles } from 'lucide-react'
import { TaskWithTags, Tag, Task } from '@/types'
import toast from 'react-hot-toast'

export default function TasksPage() {
  const supabase = createClient()
  
  const [tasks, setTasks] = useState<TaskWithTags[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPrioritizing, setIsPrioritizing] = useState(false)
  const [editingTask, setEditingTask] = useState<TaskWithTags | undefined>(undefined)
  
  const [filters, setFilters] = useState<TaskFilterState>({
    status: null,
    priority: null
  })

  const fetchTasks = useCallback(async () => {
    try {
      let query = supabase
        .from('tasks')
        .select('*, task_tags(tag_id, tags(*))')
        .order('created_at', { ascending: false })

      if (filters.status) {
        query = query.eq('status', filters.status)
      }
      if (filters.priority) {
        query = query.eq('priority', filters.priority)
      }

      const { data, error } = await query

      if (error) throw error
      setTasks(data as unknown as TaskWithTags[])
    } catch (error) {
      toast.error('Erro ao carregar tarefas')
    } finally {
      setIsLoading(false)
    }
  }, [supabase, filters])

  const fetchTags = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('tags').select('*')
      if (error) throw error
      setTags(data)
    } catch (error) {
      console.error('Erro ao carregar tags', error)
    }
  }, [supabase])

  useEffect(() => {
    fetchTasks()
    fetchTags()
  }, [fetchTasks, fetchTags])

  const handleOpenForm = (task?: TaskWithTags) => {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  const handleCloseForm = () => {
    setEditingTask(undefined)
    setIsFormOpen(false)
  }

  const handleSubmit = async (taskData: Partial<Task>, tagIds: string[]) => {
    setIsSubmitting(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Usuário não autenticado')

      let taskId = editingTask?.id

      if (taskId) {
        // Update task
        const { error: updateError } = await supabase
          .from('tasks')
          .update({
            ...taskData,
            updated_at: new Date().toISOString()
          })
          .eq('id', taskId)

        if (updateError) throw updateError
        
        // Update tags - first delete existing
        await supabase.from('task_tags').delete().eq('task_id', taskId)
      } else {
        // Create task
        const { data: newTasks, error: insertError } = await supabase
          .from('tasks')
          .insert([{ ...taskData, user_id: user.id }])
          .select()

        if (insertError) throw insertError
        taskId = newTasks[0].id
      }

      // Insert new tags
      if (tagIds.length > 0 && taskId) {
        const tagInserts = tagIds.map(tagId => ({
          task_id: taskId,
          tag_id: tagId
        }))
        await supabase.from('task_tags').insert(tagInserts)
      }

      toast.success(editingTask ? 'Tarefa atualizada' : 'Tarefa criada com sucesso')
      handleCloseForm()
      fetchTasks()
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar tarefa')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (taskId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir esta tarefa?')) return

    try {
      const { error } = await supabase.from('tasks').delete().eq('id', taskId)
      if (error) throw error
      
      toast.success('Tarefa excluída')
      fetchTasks()
    } catch (error) {
      toast.error('Erro ao excluir tarefa')
    }
  }

  const handleToggleStatus = async (taskId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'done' ? 'todo' : 'done'
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', taskId)

      if (error) throw error
      fetchTasks()
    } catch (error) {
      toast.error('Erro ao atualizar status')
    }
  }

  const handlePrioritize = async () => {
    const pendingTasks = tasks.filter(t => t.status !== 'done')
    if (pendingTasks.length === 0) {
      toast.success('Nenhuma tarefa pendente para priorizar')
      return
    }

    setIsPrioritizing(true)
    const toastId = toast.loading('Analisando tarefas com IA...')

    try {
      const response = await fetch('/api/tasks/prioritize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: pendingTasks })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erro na API')
      }

      toast.success('Tarefas priorizadas com sucesso!', { id: toastId })
      
      // Clear filters to show all pending tasks
      setFilters({ status: null, priority: null })
      fetchTasks() // Reload to see new scores
    } catch (error: any) {
      toast.error(error.message || 'Erro ao priorizar tarefas', { id: toastId })
    } finally {
      setIsPrioritizing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Minhas Tarefas</h2>
          <p className="text-muted text-sm mt-1">Gerencie e priorize seu trabalho</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="secondary" 
            className="flex items-center gap-2 border-primary text-primary hover:bg-primary/5"
            onClick={handlePrioritize}
            isLoading={isPrioritizing}
          >
            <Sparkles size={18} />
            Priorizar com IA
          </Button>
          <Button 
            className="flex items-center gap-2"
            onClick={() => handleOpenForm()}
          >
            <Plus size={18} />
            Nova Tarefa
          </Button>
        </div>
      </div>

      <TaskFilters 
        filters={filters} 
        onFilterChange={setFilters} 
      />

      <TaskList 
        tasks={tasks} 
        isLoading={isLoading} 
        onEdit={handleOpenForm}
        onDelete={handleDelete}
        onToggleStatus={handleToggleStatus}
      />

      {isFormOpen && (
        <TaskForm
          isOpen={isFormOpen}
          onClose={handleCloseForm}
          onSubmit={handleSubmit}
          initialData={editingTask}
          availableTags={tags}
          isLoading={isSubmitting}
        />
      )}
    </div>
  )
}

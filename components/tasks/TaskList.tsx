import { TaskWithTags } from '@/types'
import { TaskCard } from './TaskCard'
import { Skeleton } from '@/components/ui/Skeleton'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'

interface TaskListProps {
  tasks: TaskWithTags[]
  isLoading: boolean
  onEdit: (task: TaskWithTags) => void
  onDelete: (taskId: string) => void
  onToggleStatus: (taskId: string, currentStatus: string) => void
}

export function TaskList({ tasks, isLoading, onEdit, onDelete, onToggleStatus }: TaskListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="bg-surface border border-border rounded-xl p-5 h-48 flex flex-col justify-between">
            <div>
              <div className="flex gap-2 mb-3">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-16" />
              </div>
              <Skeleton className="h-6 w-3/4 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="flex justify-between mt-4">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-24" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center bg-surface border border-dashed border-border rounded-xl">
        <CheckCircle2 size={48} className="text-muted mb-4 opacity-50" />
        <h3 className="text-lg font-medium text-foreground mb-1">Nenhuma tarefa encontrada</h3>
        <p className="text-muted max-w-sm">
          Você não tem tarefas que correspondem aos filtros atuais ou ainda não criou nenhuma.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      <AnimatePresence>
        {tasks.map((task) => (
          <motion.div
            key={task.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            <TaskCard 
              task={task} 
              onEdit={onEdit} 
              onDelete={onDelete}
              onToggleStatus={onToggleStatus}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

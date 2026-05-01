import { TaskWithTags } from '@/types'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Calendar, MoreVertical, Edit2, CheckCircle2, Trash2, Brain } from 'lucide-react'
import { format, isPast, isToday } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface TaskCardProps {
  task: TaskWithTags
  onEdit: (task: TaskWithTags) => void
  onDelete: (taskId: string) => void
  onToggleStatus: (taskId: string, currentStatus: string) => void
}

export function TaskCard({ task, onEdit, onDelete, onToggleStatus }: TaskCardProps) {
  const isOverdue = task.due_date && isPast(new Date(task.due_date)) && !isToday(new Date(task.due_date)) && task.status !== 'done'

  const statusMap = {
    todo: { label: 'A Fazer', variant: 'todo' },
    in_progress: { label: 'Em Progresso', variant: 'in_progress' },
    done: { label: 'Concluído', variant: 'done' },
  } as const

  const priorityMap = {
    low: { label: 'Baixa', variant: 'low' },
    medium: { label: 'Média', variant: 'medium' },
    high: { label: 'Alta', variant: 'high' },
    urgent: { label: 'Urgente', variant: 'urgent' },
  } as const

  return (
    <Card hoverable className={`relative group ${task.status === 'done' ? 'opacity-75' : ''}`}>
      <CardBody className="p-5">
        <div className="flex justify-between items-start gap-4 mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={statusMap[task.status].variant as any}>
                {statusMap[task.status].label}
              </Badge>
              <Badge variant={priorityMap[task.priority].variant as any}>
                {priorityMap[task.priority].label}
              </Badge>
            </div>
            <h3 className={`font-semibold text-lg ${task.status === 'done' ? 'line-through text-muted' : 'text-foreground'}`}>
              {task.title}
            </h3>
          </div>
          
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={() => onToggleStatus(task.id, task.status)}
              className="p-1.5 text-muted hover:text-success rounded-md hover:bg-surface-hover"
              title={task.status === 'done' ? "Marcar como pendente" : "Marcar como concluída"}
            >
              <CheckCircle2 size={18} />
            </button>
            <button 
              onClick={() => onEdit(task)}
              className="p-1.5 text-muted hover:text-primary rounded-md hover:bg-surface-hover"
              title="Editar tarefa"
            >
              <Edit2 size={18} />
            </button>
            <button 
              onClick={() => onDelete(task.id)}
              className="p-1.5 text-muted hover:text-danger rounded-md hover:bg-surface-hover"
              title="Deletar tarefa"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>

        {task.description && (
          <p className="text-muted text-sm mb-4 line-clamp-2">{task.description}</p>
        )}

        {task.ai_score !== null && (
          <div className="mb-4 space-y-1">
            <div className="flex justify-between items-center text-xs text-muted">
              <span className="flex items-center gap-1"><Brain size={12}/> AI Score</span>
              <span>{task.ai_score}/100</span>
            </div>
            <div className="w-full bg-surface-hover rounded-full h-1.5 overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  task.ai_score > 80 ? 'bg-danger' : 
                  task.ai_score > 50 ? 'bg-warning' : 'bg-primary'
                }`}
                style={{ width: `${task.ai_score}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-auto pt-2">
          <div className="flex gap-2 flex-wrap">
            {task.task_tags?.map(({ tags }) => tags && (
              <span 
                key={tags.id} 
                className="px-2 py-0.5 text-xs rounded-full bg-surface-hover text-foreground border border-border"
                style={{ borderColor: `${tags.color}40`, backgroundColor: `${tags.color}10`, color: tags.color }}
              >
                {tags.name}
              </span>
            ))}
          </div>

          {task.due_date && (
            <div className={`flex items-center gap-1 text-xs font-medium ${isOverdue ? 'text-danger' : 'text-muted'}`}>
              <Calendar size={14} />
              {format(new Date(task.due_date), "d 'de' MMM", { locale: ptBR })}
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  )
}

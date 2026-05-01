import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Brain, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Task } from '@/types'

interface AISuggestionsProps {
  tasks: Task[]
}

export function AISuggestions({ tasks }: AISuggestionsProps) {
  if (tasks.length === 0) {
    return (
      <Card className="h-full bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
        <CardHeader className="border-b-0 pb-2">
          <div className="flex items-center gap-2 text-primary font-semibold">
            <Brain size={20} />
            <h3>Sugestões da IA</h3>
          </div>
        </CardHeader>
        <CardBody className="flex flex-col items-center justify-center text-center h-48">
          <p className="text-muted text-sm mb-4">
            Priorize suas tarefas com IA na aba de tarefas para ver sugestões aqui.
          </p>
          <Link href="/dashboard/tasks" className="text-primary hover:text-primary-hover text-sm font-medium flex items-center gap-1">
            Ir para Tarefas <ArrowRight size={16} />
          </Link>
        </CardBody>
      </Card>
    )
  }

  return (
    <Card className="h-full bg-gradient-to-br from-primary/5 to-transparent border-primary/20 flex flex-col">
      <CardHeader className="border-b border-primary/10 bg-surface/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary font-semibold">
            <Brain size={20} />
            <h3>Sugestões da IA</h3>
          </div>
          <Badge variant="default" className="bg-primary/10 text-primary border-primary/20">
            Top {tasks.length}
          </Badge>
        </div>
      </CardHeader>
      <CardBody className="p-0 flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto">
          {tasks.map((task, index) => (
            <div 
              key={task.id} 
              className={`p-4 hover:bg-surface-hover/50 transition-colors ${
                index < tasks.length - 1 ? 'border-b border-border/50' : ''
              }`}
            >
              <div className="flex justify-between items-start mb-2 gap-2">
                <h4 className="font-medium text-sm text-foreground line-clamp-1 flex-1">
                  {task.title}
                </h4>
                <div className="flex items-center gap-1 text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full whitespace-nowrap">
                  Score: {task.ai_score}
                </div>
              </div>
              <p className="text-xs text-muted line-clamp-2 mt-1">
                A IA sugeriu foco nesta tarefa devido à sua prioridade e prazo.
              </p>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-border/50 mt-auto bg-surface/30 text-center">
           <Link href="/dashboard/tasks" className="text-primary hover:text-primary-hover text-sm font-medium flex items-center justify-center gap-1">
            Ver todas as tarefas <ArrowRight size={16} />
          </Link>
        </div>
      </CardBody>
    </Card>
  )
}

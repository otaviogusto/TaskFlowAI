import { Filter } from 'lucide-react'

export interface TaskFilterState {
  status: string | null
  priority: string | null
}

interface TaskFiltersProps {
  filters: TaskFilterState
  onFilterChange: (filters: TaskFilterState) => void
}

export function TaskFilters({ filters, onFilterChange }: TaskFiltersProps) {
  const statuses = [
    { value: 'todo', label: 'A Fazer' },
    { value: 'in_progress', label: 'Em Progresso' },
    { value: 'done', label: 'Concluído' }
  ]
  
  const priorities = [
    { value: 'low', label: 'Baixa' },
    { value: 'medium', label: 'Média' },
    { value: 'high', label: 'Alta' },
    { value: 'urgent', label: 'Urgente' }
  ]

  const toggleStatus = (value: string) => {
    onFilterChange({
      ...filters,
      status: filters.status === value ? null : value
    })
  }

  const togglePriority = (value: string) => {
    onFilterChange({
      ...filters,
      priority: filters.priority === value ? null : value
    })
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center py-4 border-y border-border mb-6">
      <div className="flex items-center gap-2 text-muted text-sm font-medium">
        <Filter size={16} /> Filtros:
      </div>
      
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted uppercase tracking-wider font-semibold mr-1">Status</span>
        {statuses.map(s => (
          <button
            key={s.value}
            onClick={() => toggleStatus(s.value)}
            className={`px-3 py-1 text-xs rounded-full border transition-colors ${
              filters.status === s.value 
                ? 'bg-primary text-white border-primary' 
                : 'bg-surface hover:bg-surface-hover text-foreground border-border'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="hidden sm:block w-px h-6 bg-border mx-2" />

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted uppercase tracking-wider font-semibold mr-1">Prioridade</span>
        {priorities.map(p => (
          <button
            key={p.value}
            onClick={() => togglePriority(p.value)}
            className={`px-3 py-1 text-xs rounded-full border transition-colors ${
              filters.priority === p.value 
                ? 'bg-primary text-white border-primary' 
                : 'bg-surface hover:bg-surface-hover text-foreground border-border'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  )
}

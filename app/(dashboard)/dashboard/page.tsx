import { createClient } from '@/lib/supabase/server'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { ProductivityChart } from '@/components/dashboard/ProductivityChart'
import { AISuggestions } from '@/components/dashboard/AISuggestions'
import { CheckSquare, ListTodo, Flame, AlertCircle } from 'lucide-react'
import { format, subDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch metrics
  const { count: totalTasks } = await supabase
    .from('tasks')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  const { count: completedTasks } = await supabase
    .from('tasks')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('status', 'done')

  const { count: pendingTasks } = await supabase
    .from('tasks')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .neq('status', 'done')

  const { count: urgentTasks } = await supabase
    .from('tasks')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('priority', 'urgent')
    .neq('status', 'done')

  // Fetch AI suggestions (top 3 highest ai_score tasks not completed)
  const { data: aiTasks } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .neq('status', 'done')
    .not('ai_score', 'is', null)
    .order('ai_score', { ascending: false })
    .limit(3)

  // Calculate chart data (last 7 days completed tasks)
  // This is a simplified version - in a real app you'd aggregate with SQL or group by date
  // Fetching all recent completed tasks to aggregate
  const sevenDaysAgo = subDays(new Date(), 7).toISOString()
  
  const { data: recentCompleted } = await supabase
    .from('tasks')
    .select('updated_at')
    .eq('user_id', user.id)
    .eq('status', 'done')
    .gte('updated_at', sevenDaysAgo)

  // Generate last 7 days array
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(new Date(), 6 - i)
    const dateStr = format(d, 'yyyy-MM-dd')
    const displayDate = format(d, 'EEE', { locale: ptBR }) // e.g. "seg", "ter"
    
    // Count tasks completed on this date
    const count = recentCompleted?.filter(t => t.updated_at.startsWith(dateStr)).length || 0
    
    return {
      date: displayDate.charAt(0).toUpperCase() + displayDate.slice(1),
      count
    }
  })

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total de Tarefas"
          value={totalTasks || 0}
          icon={ListTodo}
          variant="neutral"
        />
        <MetricCard
          title="Tarefas Concluídas"
          value={completedTasks || 0}
          icon={CheckSquare}
          variant="success"
        />
        <MetricCard
          title="Tarefas Pendentes"
          value={pendingTasks || 0}
          icon={Flame}
          variant="warning"
        />
        <MetricCard
          title="Tarefas Urgentes"
          value={urgentTasks || 0}
          icon={AlertCircle}
          variant="danger"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
        <div className="lg:col-span-2 h-full">
          <ProductivityChart data={chartData} />
        </div>
        <div className="h-full">
          <AISuggestions tasks={aiTasks || []} />
        </div>
      </div>
    </div>
  )
}

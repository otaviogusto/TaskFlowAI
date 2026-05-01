'use client'

import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useEffect, useState } from 'react'

interface ProductivityChartProps {
  data: { date: string; count: number }[]
}

export function ProductivityChart({ data }: ProductivityChartProps) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return (
      <Card className="h-full">
        <CardHeader>
          <h3 className="font-semibold text-lg">Produtividade (Últimos 7 dias)</h3>
        </CardHeader>
        <CardBody className="h-64 flex items-center justify-center text-muted">
          Carregando gráfico...
        </CardBody>
      </Card>
    )
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <h3 className="font-semibold text-lg">Tarefas Concluídas</h3>
      </CardHeader>
      <CardBody className="flex-1 p-6 pt-0">
        <div className="h-64 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'var(--muted)', fontSize: 12 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'var(--muted)', fontSize: 12 }}
                allowDecimals={false}
              />
              <Tooltip 
                cursor={{ fill: 'var(--surface-hover)' }}
                contentStyle={{ 
                  backgroundColor: 'var(--surface)', 
                  borderColor: 'var(--border)',
                  borderRadius: '0.5rem',
                  color: 'var(--foreground)'
                }}
                itemStyle={{ color: 'var(--primary)' }}
              />
              <Bar 
                dataKey="count" 
                name="Tarefas" 
                fill="var(--color-primary)" 
                radius={[4, 4, 0, 0]} 
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  )
}

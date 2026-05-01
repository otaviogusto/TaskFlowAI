import { Card, CardBody } from '@/components/ui/Card'
import { LucideIcon } from 'lucide-react'

export type MetricVariant = 'neutral' | 'success' | 'warning' | 'danger'

interface MetricCardProps {
  title: string
  value: number | string
  icon: LucideIcon
  variant?: MetricVariant
}

export function MetricCard({ title, value, icon: Icon, variant = 'neutral' }: MetricCardProps) {
  const variantStyles = {
    neutral: 'text-primary bg-primary/10',
    success: 'text-success bg-success/10',
    warning: 'text-warning bg-warning/10',
    danger: 'text-danger bg-danger/10',
  }

  return (
    <Card hoverable>
      <CardBody className="p-6">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-lg ${variantStyles[variant]}`}>
            <Icon size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-muted uppercase tracking-wider">{title}</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">{value}</h3>
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

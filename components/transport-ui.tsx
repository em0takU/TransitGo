import { Car, Bus, Truck, Star, Clock, MapPin, CreditCard, Wallet, Banknote, ArrowRightLeft, CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { VehicleType, PaymentMethod } from '@/lib/types'

export function VehicleIcon({ type, className }: { type: VehicleType; className?: string }) {
  const icons = {
    car: Car,
    bus: Bus,
    truck: Truck,
  }
  const Icon = icons[type]
  return <Icon className={cn('h-5 w-5', className)} />
}

export function VehicleTypeBadge({ type }: { type: VehicleType }) {
  const labels = {
    car: 'Auto',
    bus: 'Autobús',
    truck: 'Camión',
  }
  const colors = {
    car: 'bg-blue-100 text-blue-700',
    bus: 'bg-green-100 text-green-700',
    truck: 'bg-orange-100 text-orange-700',
  }
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', colors[type])}>
      <VehicleIcon type={type} className="h-3.5 w-3.5" />
      {labels[type]}
    </span>
  )
}

export function PaymentMethodIcon({ method, className }: { method: PaymentMethod; className?: string }) {
  const icons = {
    cash: Banknote,
    card: CreditCard,
    transfer: ArrowRightLeft,
    wallet: Wallet,
  }
  const Icon = icons[method]
  return <Icon className={cn('h-5 w-5', className)} />
}

export function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  const labels = {
    cash: 'Efectivo',
    card: 'Tarjeta',
    transfer: 'Transferencia',
    wallet: 'Cartera',
  }
  const colors = {
    cash: 'bg-emerald-100 text-emerald-700',
    card: 'bg-blue-100 text-blue-700',
    transfer: 'bg-purple-100 text-purple-700',
    wallet: 'bg-amber-100 text-amber-700',
  }
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', colors[method])}>
      <PaymentMethodIcon method={method} className="h-3.5 w-3.5" />
      {labels[method]}
    </span>
  )
}

export function StatusBadge({ status, type = 'trip' }: { status: string; type?: 'trip' | 'complaint' | 'report' | 'driver' | 'vehicle' | 'payment' }) {
  const configs: Record<string, { label: string; color: string; icon: typeof CheckCircle2 }> = {
    pending: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    confirmed: { label: 'Confirmado', color: 'bg-blue-100 text-blue-700', icon: CheckCircle2 },
    in_progress: { label: 'En progreso', color: 'bg-indigo-100 text-indigo-700', icon: Loader2 },
    completed: { label: 'Completado', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
    cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-700', icon: XCircle },
    open: { label: 'Abierto', color: 'bg-red-100 text-red-700', icon: AlertCircle },
    resolved: { label: 'Resuelto', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
    closed: { label: 'Cerrado', color: 'bg-gray-100 text-gray-700', icon: XCircle },
    reviewed: { label: 'Revisado', color: 'bg-blue-100 text-blue-700', icon: CheckCircle2 },
    available: { label: 'Disponible', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
    busy: { label: 'Ocupado', color: 'bg-orange-100 text-orange-700', icon: Loader2 },
    offline: { label: 'Desconectado', color: 'bg-gray-100 text-gray-700', icon: XCircle },
    active: { label: 'Activo', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
    maintenance: { label: 'Mantenimiento', color: 'bg-yellow-100 text-yellow-700', icon: AlertCircle },
    inactive: { label: 'Inactivo', color: 'bg-gray-100 text-gray-700', icon: XCircle },
    paid: { label: 'Pagado', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
    refunded: { label: 'Reembolsado', color: 'bg-purple-100 text-purple-700', icon: ArrowRightLeft },
  }

  const config = configs[status] || { label: status, color: 'bg-gray-100 text-gray-700', icon: AlertCircle }
  const Icon = config.icon

  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', config.color)}>
      <Icon className={cn('h-3.5 w-3.5', status === 'in_progress' || status === 'busy' ? 'animate-spin' : '')} />
      {config.label}
    </span>
  )
}

export function RatingStars({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const fullStars = Math.floor(rating)
  const hasHalfStar = rating % 1 >= 0.5
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5'

  return (
    <div className="flex items-center gap-0.5">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={cn(
            iconSize,
            i < fullStars
              ? 'fill-yellow-400 text-yellow-400'
              : i === fullStars && hasHalfStar
              ? 'fill-yellow-400/50 text-yellow-400'
              : 'text-gray-300'
          )}
        />
      ))}
      <span className={cn('ml-1 font-medium', size === 'sm' ? 'text-xs' : 'text-sm')}>
        {rating.toFixed(1)}
      </span>
    </div>
  )
}

export function RouteDisplay({ origin, destination, compact = false }: { origin: string; destination: string; compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <span className="truncate max-w-[100px]">{origin}</span>
        <ArrowRightLeft className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        <span className="truncate max-w-[100px]">{destination}</span>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 h-3 w-3 rounded-full bg-green-500 ring-4 ring-green-100" />
        <div>
          <p className="text-xs text-muted-foreground">Origen</p>
          <p className="font-medium">{origin}</p>
        </div>
      </div>
      <div className="ml-1.5 h-4 w-px bg-border" />
      <div className="flex items-start gap-3">
        <div className="mt-0.5 h-3 w-3 rounded-full bg-red-500 ring-4 ring-red-100" />
        <div>
          <p className="text-xs text-muted-foreground">Destino</p>
          <p className="font-medium">{destination}</p>
        </div>
      </div>
    </div>
  )
}

export function PriorityBadge({ priority }: { priority: 'low' | 'medium' | 'high' }) {
  const configs = {
    low: { label: 'Baja', color: 'bg-gray-100 text-gray-700' },
    medium: { label: 'Media', color: 'bg-yellow-100 text-yellow-700' },
    high: { label: 'Alta', color: 'bg-red-100 text-red-700' },
  }
  const config = configs[priority]

  return (
    <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium', config.color)}>
      {config.label}
    </span>
  )
}

export function StatCard({ label, value, icon: Icon, trend, color = 'blue' }: {
  label: string
  value: string | number
  icon: typeof Car
  trend?: { value: number; positive: boolean }
  color?: 'blue' | 'green' | 'orange' | 'purple'
}) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
  }

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className={cn('rounded-lg p-2.5', colors[color])}>
          <Icon className="h-5 w-5" />
        </div>
        {trend && (
          <span className={cn('text-xs font-medium', trend.positive ? 'text-green-600' : 'text-red-600')}>
            {trend.positive ? '+' : ''}{trend.value}%
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}

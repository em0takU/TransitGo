'use client'

import { useState } from 'react'
import { useTransport } from '@/lib/transport-context'
import type { Report } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { StatusBadge } from '@/components/transport-ui'
import { FileText, Search, AlertTriangle, Wrench, Car, HelpCircle, CheckCircle, Eye, User } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export function ReportsManagement() {
  const { reports, trips, routes, drivers, updateReport } = useTransport()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')

  const filteredReports = reports
    .filter(report => {
      const driver = drivers.find(d => d.id === report.driverId)
      const matchesSearch = 
        report.description.toLowerCase().includes(search.toLowerCase()) ||
        driver?.name.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = filterStatus === 'all' || report.status === filterStatus
      const matchesType = filterType === 'all' || report.type === filterType
      return matchesSearch && matchesStatus && matchesType
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const stats = {
    pending: reports.filter(r => r.status === 'pending').length,
    reviewed: reports.filter(r => r.status === 'reviewed').length,
    resolved: reports.filter(r => r.status === 'resolved').length,
    incidents: reports.filter(r => r.type === 'incident').length,
    accidents: reports.filter(r => r.type === 'accident').length,
  }

  const getTypeConfig = (type: Report['type']) => {
    const configs = {
      incident: { label: 'Incidente', icon: AlertTriangle, color: 'text-yellow-600 bg-yellow-100' },
      accident: { label: 'Accidente', icon: Car, color: 'text-red-600 bg-red-100' },
      technical: { label: 'Tecnico', icon: Wrench, color: 'text-blue-600 bg-blue-100' },
      other: { label: 'Otro', icon: HelpCircle, color: 'text-gray-600 bg-gray-100' },
    }
    return configs[type]
  }

  const handleStatusChange = (reportId: string, newStatus: Report['status']) => {
    updateReport(reportId, { status: newStatus })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold">Reportes</h2>
        <p className="text-muted-foreground">Revisa los reportes de incidentes y problemas tecnicos</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <Card className={stats.pending > 0 ? 'border-yellow-200 bg-yellow-50' : ''}>
          <CardContent className="pt-4 pb-4 text-center">
            <p className={`text-2xl font-bold ${stats.pending > 0 ? 'text-yellow-600' : ''}`}>{stats.pending}</p>
            <p className="text-xs text-muted-foreground">Pendientes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.reviewed}</p>
            <p className="text-xs text-muted-foreground">Revisados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
            <p className="text-xs text-muted-foreground">Resueltos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-yellow-600">{stats.incidents}</p>
            <p className="text-xs text-muted-foreground">Incidentes</p>
          </CardContent>
        </Card>
        <Card className={stats.accidents > 0 ? 'border-red-200 bg-red-50' : ''}>
          <CardContent className="pt-4 pb-4 text-center">
            <p className={`text-2xl font-bold ${stats.accidents > 0 ? 'text-red-600' : ''}`}>{stats.accidents}</p>
            <p className="text-xs text-muted-foreground">Accidentes</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por descripcion o conductor..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="pending">Pendiente</SelectItem>
                <SelectItem value="reviewed">Revisado</SelectItem>
                <SelectItem value="resolved">Resuelto</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="incident">Incidente</SelectItem>
                <SelectItem value="accident">Accidente</SelectItem>
                <SelectItem value="technical">Tecnico</SelectItem>
                <SelectItem value="other">Otro</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Reports List */}
      <div className="space-y-4">
        {filteredReports.map(report => {
          const typeConfig = getTypeConfig(report.type)
          const driver = drivers.find(d => d.id === report.driverId)
          const trip = trips.find(t => t.id === report.tripId)
          const route = trip ? routes.find(r => r.id === trip.routeId) : null
          const TypeIcon = typeConfig.icon

          return (
            <Card key={report.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-4 mb-4">
                      <div className={cn('h-12 w-12 rounded-xl flex items-center justify-center', typeConfig.color)}>
                        <TypeIcon className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium', typeConfig.color)}>
                            {typeConfig.label}
                          </span>
                          <StatusBadge status={report.status} type="report" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(report.createdAt), 'PPP p', { locale: es })}
                        </p>
                      </div>
                    </div>

                    <p className="mb-4">{report.description}</p>

                    <div className="flex flex-wrap gap-4 text-sm">
                      {driver && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <User className="h-4 w-4" />
                          <span>{driver.name}</span>
                        </div>
                      )}
                      {route && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Car className="h-4 w-4" />
                          <span>{route.name}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex md:flex-col gap-2">
                    {report.status === 'pending' && (
                      <>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleStatusChange(report.id, 'reviewed')}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Revisar
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => handleStatusChange(report.id, 'resolved')}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Resolver
                        </Button>
                      </>
                    )}
                    {report.status === 'reviewed' && (
                      <Button 
                        size="sm"
                        onClick={() => handleStatusChange(report.id, 'resolved')}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Resolver
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {filteredReports.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No se encontraron reportes</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

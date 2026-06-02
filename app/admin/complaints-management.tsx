'use client'

import { useState } from 'react'
import { useTransport } from '@/lib/transport-context'
import type { Complaint } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { StatusBadge, PriorityBadge } from '@/components/transport-ui'
import { AlertCircle, Search, MessageSquare, Clock, User, CheckCircle } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export function ComplaintsManagement() {
  const { complaints, trips, routes, updateComplaint } = useTransport()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null)
  const [responseText, setResponseText] = useState('')

  const filteredComplaints = complaints
    .filter(complaint => {
      const matchesSearch = 
        complaint.clientName.toLowerCase().includes(search.toLowerCase()) ||
        complaint.description.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = filterStatus === 'all' || complaint.status === filterStatus
      const matchesPriority = filterPriority === 'all' || complaint.priority === filterPriority
      return matchesSearch && matchesStatus && matchesPriority
    })
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 }
      if (a.status === 'open' && b.status !== 'open') return -1
      if (a.status !== 'open' && b.status === 'open') return 1
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    })

  const stats = {
    open: complaints.filter(c => c.status === 'open').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    resolved: complaints.filter(c => c.status === 'resolved').length,
    highPriority: complaints.filter(c => c.priority === 'high' && c.status === 'open').length,
  }

  const handleRespond = () => {
    if (!selectedComplaint || !responseText) return

    updateComplaint(selectedComplaint.id, {
      response: responseText,
      status: 'resolved',
      resolvedAt: new Date(),
    })
    setSelectedComplaint(null)
    setResponseText('')
  }

  const handleStatusChange = (complaintId: string, newStatus: Complaint['status']) => {
    updateComplaint(complaintId, { status: newStatus })
  }

  const getTypeLabel = (type: Complaint['type']) => {
    const labels = {
      driver: 'Conductor',
      vehicle: 'Vehiculo',
      service: 'Servicio',
      payment: 'Pago',
      other: 'Otro',
    }
    return labels[type]
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold">Quejas y Reclamos</h2>
        <p className="text-muted-foreground">Gestiona las quejas de los clientes</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className={stats.open > 0 ? 'border-red-200 bg-red-50' : ''}>
          <CardContent className="pt-4 pb-4 text-center">
            <p className={`text-2xl font-bold ${stats.open > 0 ? 'text-red-600' : ''}`}>{stats.open}</p>
            <p className="text-xs text-muted-foreground">Abiertas</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-yellow-600">{stats.inProgress}</p>
            <p className="text-xs text-muted-foreground">En Proceso</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
            <p className="text-xs text-muted-foreground">Resueltas</p>
          </CardContent>
        </Card>
        <Card className={stats.highPriority > 0 ? 'border-orange-200 bg-orange-50' : ''}>
          <CardContent className="pt-4 pb-4 text-center">
            <p className={`text-2xl font-bold ${stats.highPriority > 0 ? 'text-orange-600' : ''}`}>{stats.highPriority}</p>
            <p className="text-xs text-muted-foreground">Alta Prioridad</p>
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
                placeholder="Buscar por cliente o descripcion..."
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
                <SelectItem value="open">Abiertos</SelectItem>
                <SelectItem value="in_progress">En Proceso</SelectItem>
                <SelectItem value="resolved">Resueltos</SelectItem>
                <SelectItem value="closed">Cerrados</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Prioridad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="high">Alta</SelectItem>
                <SelectItem value="medium">Media</SelectItem>
                <SelectItem value="low">Baja</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Complaints List */}
      <div className="space-y-4">
        {filteredComplaints.map(complaint => {
          const trip = trips.find(t => t.id === complaint.tripId)
          const route = trip ? routes.find(r => r.id === trip.routeId) : null

          return (
            <Card key={complaint.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                        <User className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-semibold">{complaint.clientName}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(complaint.createdAt), 'PPP p', { locale: es })}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      <StatusBadge status={complaint.status} type="complaint" />
                      <PriorityBadge priority={complaint.priority} />
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-muted">
                        {getTypeLabel(complaint.type)}
                      </span>
                    </div>

                    <p className="text-sm mb-3">{complaint.description}</p>

                    {route && (
                      <p className="text-sm text-muted-foreground">
                        Viaje: {route.name}
                      </p>
                    )}

                    {complaint.response && (
                      <div className="mt-4 p-3 rounded-lg bg-green-50 border border-green-100">
                        <p className="text-sm font-medium text-green-800 mb-1">Respuesta:</p>
                        <p className="text-sm text-green-700">{complaint.response}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex md:flex-col gap-2">
                    {complaint.status === 'open' && (
                      <>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleStatusChange(complaint.id, 'in_progress')}
                        >
                          Tomar Caso
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => setSelectedComplaint(complaint)}
                        >
                          <MessageSquare className="h-4 w-4 mr-1" />
                          Responder
                        </Button>
                      </>
                    )}
                    {complaint.status === 'in_progress' && (
                      <Button 
                        size="sm"
                        onClick={() => setSelectedComplaint(complaint)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Resolver
                      </Button>
                    )}
                    {complaint.status === 'resolved' && !complaint.response && (
                      <Button 
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(complaint.id, 'closed')}
                      >
                        Cerrar
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {filteredComplaints.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No se encontraron quejas</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Response Dialog */}
      <Dialog open={!!selectedComplaint} onOpenChange={() => { setSelectedComplaint(null); setResponseText('') }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Responder a la Queja</DialogTitle>
            <DialogDescription>
              Escribe una respuesta para el cliente
            </DialogDescription>
          </DialogHeader>
          {selectedComplaint && (
            <div className="space-y-4 py-4">
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="font-medium mb-2">{selectedComplaint.clientName}</p>
                <p className="text-sm text-muted-foreground">{selectedComplaint.description}</p>
              </div>
              <Textarea
                placeholder="Escribe tu respuesta aqui..."
                value={responseText}
                onChange={e => setResponseText(e.target.value)}
                rows={4}
              />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setSelectedComplaint(null); setResponseText('') }}>
              Cancelar
            </Button>
            <Button onClick={handleRespond} disabled={!responseText}>
              Enviar y Resolver
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

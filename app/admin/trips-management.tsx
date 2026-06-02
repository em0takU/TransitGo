'use client'

import { useState } from 'react'
import { useTransport } from '@/lib/transport-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { StatusBadge, PaymentMethodBadge, VehicleTypeBadge, RouteDisplay } from '@/components/transport-ui'
import { MapPin, Search, Eye, Play, CheckCircle, XCircle, Calendar, User, Car } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export function TripsManagement() {
  const { trips, drivers, vehicles, routes, startTrip, completeTrip, cancelTrip, updateTrip } = useTransport()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [selectedTrip, setSelectedTrip] = useState<string | null>(null)

  const filteredTrips = trips
    .filter(trip => {
      const route = routes.find(r => r.id === trip.routeId)
      const driver = drivers.find(d => d.id === trip.driverId)
      const matchesSearch = 
        trip.clientName.toLowerCase().includes(search.toLowerCase()) ||
        route?.name.toLowerCase().includes(search.toLowerCase()) ||
        driver?.name.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = filterStatus === 'all' || trip.status === filterStatus
      return matchesSearch && matchesStatus
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const tripDetails = selectedTrip ? trips.find(t => t.id === selectedTrip) : null
  const tripRoute = tripDetails ? routes.find(r => r.id === tripDetails.routeId) : null
  const tripDriver = tripDetails ? drivers.find(d => d.id === tripDetails.driverId) : null
  const tripVehicle = tripDetails ? vehicles.find(v => v.id === tripDetails.vehicleId) : null

  const stats = {
    total: trips.length,
    active: trips.filter(t => t.status === 'in_progress').length,
    pending: trips.filter(t => t.status === 'pending' || t.status === 'confirmed').length,
    completed: trips.filter(t => t.status === 'completed').length,
    cancelled: trips.filter(t => t.status === 'cancelled').length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold">Viajes</h2>
        <p className="text-muted-foreground">Monitorea y gestiona todos los viajes</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.active}</p>
            <p className="text-xs text-muted-foreground">En Progreso</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            <p className="text-xs text-muted-foreground">Pendientes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            <p className="text-xs text-muted-foreground">Completados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-red-600">{stats.cancelled}</p>
            <p className="text-xs text-muted-foreground">Cancelados</p>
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
                placeholder="Buscar por cliente, ruta o conductor..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="pending">Pendiente</SelectItem>
                <SelectItem value="confirmed">Confirmado</SelectItem>
                <SelectItem value="in_progress">En Progreso</SelectItem>
                <SelectItem value="completed">Completado</SelectItem>
                <SelectItem value="cancelled">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Trips Table */}
      <Card>
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Cliente</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Ruta</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Conductor</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Fecha</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Estado</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Pago</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Precio</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredTrips.map(trip => {
                  const route = routes.find(r => r.id === trip.routeId)
                  const driver = drivers.find(d => d.id === trip.driverId)
                  const vehicle = vehicles.find(v => v.id === trip.vehicleId)

                  return (
                    <tr key={trip.id} className="border-b hover:bg-muted/50">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{trip.clientName}</p>
                          <p className="text-sm text-muted-foreground">{trip.clientPhone}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium">{route?.name}</p>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span>{driver?.name || 'Sin asignar'}</span>
                          {vehicle && <VehicleTypeBadge type={vehicle.type} />}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <p>{format(new Date(trip.scheduledAt), 'dd/MM/yyyy')}</p>
                          <p className="text-sm text-muted-foreground">{format(new Date(trip.scheduledAt), 'HH:mm')}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={trip.status} />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1">
                          <PaymentMethodBadge method={trip.paymentMethod} />
                          <StatusBadge status={trip.paymentStatus} type="payment" />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="font-bold">${trip.price}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setSelectedTrip(trip.id)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          {(trip.status === 'pending' || trip.status === 'confirmed') && (
                            <>
                              <Button variant="ghost" size="sm" className="text-green-600" onClick={() => startTrip(trip.id)}>
                                <Play className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" className="text-red-600" onClick={() => cancelTrip(trip.id)}>
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          {trip.status === 'in_progress' && (
                            <Button variant="ghost" size="sm" className="text-green-600" onClick={() => completeTrip(trip.id)}>
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {filteredTrips.length === 0 && (
            <div className="py-12 text-center">
              <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No se encontraron viajes</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Trip Details Dialog */}
      <Dialog open={!!selectedTrip} onOpenChange={() => setSelectedTrip(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detalles del Viaje</DialogTitle>
          </DialogHeader>
          {tripDetails && tripRoute && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <StatusBadge status={tripDetails.status} />
                <span className="text-2xl font-bold">${tripDetails.price}</span>
              </div>

              <div className="p-4 rounded-xl bg-muted/50 space-y-3">
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{tripDetails.clientName}</p>
                    <p className="text-sm text-muted-foreground">{tripDetails.clientPhone}</p>
                  </div>
                </div>
              </div>

              <RouteDisplay origin={tripRoute.origin.name} destination={tripRoute.destination.name} />

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Distancia</p>
                  <p className="font-semibold">{tripRoute.distance} km</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Tiempo estimado</p>
                  <p className="font-semibold">{tripRoute.estimatedTime} min</p>
                </div>
              </div>

              {tripDriver && tripVehicle && (
                <div className="p-4 rounded-xl border">
                  <p className="text-sm font-medium mb-2">Conductor y Vehiculo</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{tripDriver.name}</p>
                      <p className="text-sm text-muted-foreground">{tripVehicle.brand} {tripVehicle.model}</p>
                    </div>
                    <VehicleTypeBadge type={tripVehicle.type} />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4">
                <PaymentMethodBadge method={tripDetails.paymentMethod} />
                <StatusBadge status={tripDetails.paymentStatus} type="payment" />
              </div>

              <div className="flex gap-2 pt-4">
                {(tripDetails.status === 'pending' || tripDetails.status === 'confirmed') && (
                  <>
                    <Button className="flex-1" onClick={() => { startTrip(tripDetails.id); setSelectedTrip(null) }}>
                      <Play className="h-4 w-4 mr-2" />
                      Iniciar
                    </Button>
                    <Button variant="destructive" className="flex-1" onClick={() => { cancelTrip(tripDetails.id); setSelectedTrip(null) }}>
                      Cancelar
                    </Button>
                  </>
                )}
                {tripDetails.status === 'in_progress' && (
                  <Button className="flex-1" onClick={() => { completeTrip(tripDetails.id); setSelectedTrip(null) }}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Completar
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

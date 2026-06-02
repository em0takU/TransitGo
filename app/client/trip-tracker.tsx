'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useTransport } from '@/lib/transport-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatusBadge, PaymentMethodBadge, RatingStars, RouteDisplay, VehicleTypeBadge } from '@/components/transport-ui'
import { MapPin, Phone, MessageSquare, Clock, User, Car, Navigation, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'

const TransportMap = dynamic(
  () => import('@/components/transport-map').then(mod => mod.TransportMap),
  { ssr: false, loading: () => <div className="h-[400px] bg-muted rounded-xl animate-pulse" /> }
)

export function TripTracker() {
  const { trips, client, getDriverById, getVehicleById, getRouteById, startTrip, completeTrip, cancelTrip, addComplaint } = useTransport()
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null)
  
  const activeTrips = trips.filter(t => 
    t.clientId === client.id && 
    (t.status === 'in_progress' || t.status === 'confirmed' || t.status === 'pending')
  )

  const selectedTrip = selectedTripId 
    ? trips.find(t => t.id === selectedTripId) 
    : activeTrips[0]

  const driver = selectedTrip ? getDriverById(selectedTrip.driverId) : null
  const vehicle = selectedTrip ? getVehicleById(selectedTrip.vehicleId) : null
  const route = selectedTrip ? getRouteById(selectedTrip.routeId) : null

  // Auto-select first active trip
  useEffect(() => {
    if (!selectedTripId && activeTrips.length > 0) {
      setSelectedTripId(activeTrips[0].id)
    }
  }, [activeTrips, selectedTripId])

  if (activeTrips.length === 0) {
    return (
      <Card className="max-w-xl mx-auto">
        <CardContent className="pt-12 pb-8 text-center">
          <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
            <Navigation className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-bold mb-2">No tienes viajes activos</h2>
          <p className="text-muted-foreground mb-6">
            Reserva un viaje para ver el seguimiento en tiempo real
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-2">Viajes Activos</h2>
        <p className="text-muted-foreground">Sigue tus viajes en tiempo real</p>
      </div>

      {/* Trip Selector */}
      {activeTrips.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {activeTrips.map(trip => {
            const tripRoute = getRouteById(trip.routeId)
            return (
              <button
                key={trip.id}
                onClick={() => setSelectedTripId(trip.id)}
                className={cn(
                  'flex-shrink-0 px-4 py-2 rounded-xl border transition-all',
                  selectedTripId === trip.id
                    ? 'border-primary bg-primary/5'
                    : 'hover:border-primary/50'
                )}
              >
                <p className="font-medium text-sm">{tripRoute?.name}</p>
                <StatusBadge status={trip.status} />
              </button>
            )
          })}
        </div>
      )}

      {selectedTrip && route && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Map */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Seguimiento en Vivo
                </CardTitle>
                <StatusBadge status={selectedTrip.status} />
              </div>
            </CardHeader>
            <CardContent>
              <TransportMap
                origin={route.origin}
                destination={route.destination}
                waypoints={route.waypoints}
                currentPosition={selectedTrip.currentPosition}
                showRoute={true}
                height="350px"
                animate={selectedTrip.status === 'in_progress'}
              />
            </CardContent>
          </Card>

          {/* Trip Details */}
          <Card>
            <CardHeader>
              <CardTitle>Detalles del Viaje</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <RouteDisplay origin={route.origin.name} destination={route.destination.name} />
              
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-muted-foreground">Distancia</p>
                  <p className="font-semibold">{route.distance} km</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tiempo estimado</p>
                  <p className="font-semibold">{route.estimatedTime} min</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Programado</p>
                  <p className="font-semibold">{format(new Date(selectedTrip.scheduledAt), 'p', { locale: es })}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Precio</p>
                  <p className="font-semibold text-primary">${selectedTrip.price.toFixed(2)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-4 border-t">
                <PaymentMethodBadge method={selectedTrip.paymentMethod} />
                <StatusBadge status={selectedTrip.paymentStatus} type="payment" />
              </div>
            </CardContent>
          </Card>

          {/* Driver Info */}
          <Card>
            <CardHeader>
              <CardTitle>Tu Conductor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {driver && vehicle ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-8 w-8 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-lg">{driver.name}</p>
                      <RatingStars rating={driver.rating} size="md" />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-muted/50 space-y-3">
                    <div className="flex items-center gap-3">
                      <Car className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Vehiculo</p>
                        <p className="font-medium">{vehicle.brand} {vehicle.model} - {vehicle.color}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Placa</span>
                      <span className="font-mono font-bold text-lg">{vehicle.plate}</span>
                    </div>
                    <VehicleTypeBadge type={vehicle.type} />
                  </div>

                  <div className="flex gap-3">
                    <Button variant="outline" className="flex-1">
                      <Phone className="h-4 w-4 mr-2" />
                      Llamar
                    </Button>
                    <Button variant="outline" className="flex-1">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Mensaje
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted-foreground">Asignando conductor...</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Acciones</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {selectedTrip.status === 'pending' && (
                  <>
                    <Button onClick={() => startTrip(selectedTrip.id)} className="flex-1 min-w-[150px]">
                      <Navigation className="h-4 w-4 mr-2" />
                      Simular Inicio
                    </Button>
                    <Button variant="destructive" onClick={() => cancelTrip(selectedTrip.id)} className="flex-1 min-w-[150px]">
                      <XCircle className="h-4 w-4 mr-2" />
                      Cancelar Viaje
                    </Button>
                  </>
                )}
                {selectedTrip.status === 'confirmed' && (
                  <>
                    <Button onClick={() => startTrip(selectedTrip.id)} className="flex-1 min-w-[150px]">
                      <Navigation className="h-4 w-4 mr-2" />
                      Simular Inicio
                    </Button>
                    <Button variant="destructive" onClick={() => cancelTrip(selectedTrip.id)} className="flex-1 min-w-[150px]">
                      <XCircle className="h-4 w-4 mr-2" />
                      Cancelar Viaje
                    </Button>
                  </>
                )}
                {selectedTrip.status === 'in_progress' && (
                  <>
                    <Button onClick={() => completeTrip(selectedTrip.id)} className="flex-1 min-w-[150px]">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Simular Llegada
                    </Button>
                    <Button variant="outline" onClick={() => {
                      addComplaint({
                        tripId: selectedTrip.id,
                        clientId: client.id,
                        clientName: client.name,
                        type: 'service',
                        description: 'Problema reportado durante el viaje',
                        status: 'open',
                        priority: 'medium',
                      })
                    }} className="flex-1 min-w-[150px]">
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Reportar Problema
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

'use client'

import { useTransport } from '@/lib/transport-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge, PaymentMethodBadge, VehicleTypeBadge, RatingStars, RouteDisplay } from '@/components/transport-ui'
import { Calendar, MapPin, Clock, User, Star } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export function TripHistory() {
  const { trips, client, getDriverById, getVehicleById, getRouteById } = useTransport()

  const clientTrips = trips
    .filter(t => t.clientId === client.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const completedTrips = clientTrips.filter(t => t.status === 'completed')
  const cancelledTrips = clientTrips.filter(t => t.status === 'cancelled')

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-2">Historial de Viajes</h2>
        <p className="text-muted-foreground">Revisa todos tus viajes anteriores</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-3xl font-bold">{clientTrips.length}</p>
            <p className="text-sm text-muted-foreground">Total viajes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-3xl font-bold text-green-600">{completedTrips.length}</p>
            <p className="text-sm text-muted-foreground">Completados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-3xl font-bold text-red-600">{cancelledTrips.length}</p>
            <p className="text-sm text-muted-foreground">Cancelados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-3xl font-bold text-primary">
              ${completedTrips.reduce((sum, t) => sum + t.price, 0).toFixed(0)}
            </p>
            <p className="text-sm text-muted-foreground">Total gastado</p>
          </CardContent>
        </Card>
      </div>

      {/* Trip List */}
      <Card>
        <CardHeader>
          <CardTitle>Todos los Viajes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {clientTrips.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No tienes viajes en tu historial</p>
            </div>
          ) : (
            clientTrips.map(trip => {
              const route = getRouteById(trip.routeId)
              const driver = getDriverById(trip.driverId)
              const vehicle = getVehicleById(trip.vehicleId)

              return (
                <div key={trip.id} className="p-4 rounded-xl border hover:bg-muted/50 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold">{route?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(trip.createdAt), 'PPP', { locale: es })} a las {format(new Date(trip.scheduledAt), 'p', { locale: es })}
                      </p>
                    </div>
                    <StatusBadge status={trip.status} />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      {route && (
                        <RouteDisplay origin={route.origin.name} destination={route.destination.name} compact />
                      )}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {route?.distance} km
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {route?.estimatedTime} min
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2">
                      <p className="text-xl font-bold">${trip.price.toFixed(2)}</p>
                      <div className="flex items-center gap-2">
                        <PaymentMethodBadge method={trip.paymentMethod} />
                        {vehicle && <VehicleTypeBadge type={vehicle.type} />}
                      </div>
                    </div>
                  </div>

                  {driver && trip.status === 'completed' && (
                    <div className="mt-4 pt-4 border-t flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                          <User className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">{driver.name}</p>
                          <RatingStars rating={driver.rating} />
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-yellow-500">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button key={star} className="hover:scale-110 transition-transform">
                            <Star className="h-5 w-5" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </CardContent>
      </Card>
    </div>
  )
}

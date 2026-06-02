'use client'

import { useState } from 'react'
import { useTransport } from '@/lib/transport-context'
import type { VehicleType, PaymentMethod } from '@/lib/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { VehicleIcon, VehicleTypeBadge, PaymentMethodIcon, RatingStars, RouteDisplay } from '@/components/transport-ui'
import { Car, Bus, Truck, MapPin, Clock, CreditCard, Banknote, Wallet, ArrowRightLeft, Calendar as CalendarIcon, CheckCircle, Users, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export function BookingForm() {
  const { routes, vehicles, drivers, bookTrip, getAvailableDriversForVehicleType } = useTransport()
  
  const [step, setStep] = useState(1)
  const [selectedRoute, setSelectedRoute] = useState<string>('')
  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleType | ''>('')
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | ''>('')
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedTime, setSelectedTime] = useState('10:00')
  const [bookingComplete, setBookingComplete] = useState(false)

  const route = routes.find(r => r.id === selectedRoute)
  const availableDrivers = selectedVehicleType ? getAvailableDriversForVehicleType(selectedVehicleType) : []
  const selectedDriver = availableDrivers[0]
  const selectedVehicle = selectedDriver ? vehicles.find(v => v.id === selectedDriver.vehicleId) : null

  const vehicleTypes: { type: VehicleType; label: string; icon: typeof Car; desc: string }[] = [
    { type: 'car', label: 'Auto', icon: Car, desc: '1-4 pasajeros' },
    { type: 'bus', label: 'Autobus', icon: Bus, desc: '5-18 pasajeros' },
    { type: 'truck', label: 'Camion', icon: Truck, desc: 'Carga pesada' },
  ]

  const paymentMethods: { method: PaymentMethod; label: string; icon: typeof CreditCard; desc: string }[] = [
    { method: 'card', label: 'Tarjeta', icon: CreditCard, desc: 'Debito o credito' },
    { method: 'cash', label: 'Efectivo', icon: Banknote, desc: 'Pago al conductor' },
    { method: 'wallet', label: 'Cartera', icon: Wallet, desc: 'Saldo disponible' },
    { method: 'transfer', label: 'Transferencia', icon: ArrowRightLeft, desc: 'SPEI' },
  ]

  const handleBooking = () => {
    if (!selectedRoute || !selectedVehicleType || !selectedPayment) return

    const scheduledAt = new Date(selectedDate)
    const [hours, minutes] = selectedTime.split(':')
    scheduledAt.setHours(parseInt(hours), parseInt(minutes))

    bookTrip({
      routeId: selectedRoute,
      vehicleType: selectedVehicleType,
      paymentMethod: selectedPayment,
      scheduledAt,
    })

    setBookingComplete(true)
  }

  const resetBooking = () => {
    setStep(1)
    setSelectedRoute('')
    setSelectedVehicleType('')
    setSelectedPayment('')
    setSelectedDate(new Date())
    setSelectedTime('10:00')
    setBookingComplete(false)
  }

  if (bookingComplete) {
    return (
      <Card className="max-w-xl mx-auto">
        <CardContent className="pt-12 pb-8 text-center">
          <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Reserva Confirmada</h2>
          <p className="text-muted-foreground mb-6">
            Tu viaje ha sido reservado exitosamente. Recibiras una notificacion cuando el conductor este en camino.
          </p>
          <div className="bg-muted/50 rounded-xl p-4 mb-6 text-left">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ruta</span>
                <span className="font-medium">{route?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fecha</span>
                <span className="font-medium">{format(selectedDate, 'PPP', { locale: es })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Hora</span>
                <span className="font-medium">{selectedTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Precio</span>
                <span className="font-bold text-lg">${route?.price.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <Button onClick={resetBooking} className="w-full">
            Reservar otro viaje
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-2">Reservar Viaje</h2>
        <p className="text-muted-foreground">Selecciona tu ruta, vehiculo y metodo de pago</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3, 4].map(s => (
          <div key={s} className="flex items-center flex-1">
            <button
              onClick={() => s < step && setStep(s)}
              className={cn(
                'h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
                step >= s
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              {s}
            </button>
            {s < 4 && (
              <div className={cn(
                'flex-1 h-1 mx-2 rounded-full',
                step > s ? 'bg-primary' : 'bg-muted'
              )} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Select Route */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Selecciona tu Ruta
            </CardTitle>
            <CardDescription>Elige el origen y destino de tu viaje</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {routes.map(r => (
              <button
                key={r.id}
                onClick={() => setSelectedRoute(r.id)}
                className={cn(
                  'w-full p-4 rounded-xl border text-left transition-all',
                  selectedRoute === r.id
                    ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                    : 'hover:border-primary/50 hover:bg-muted/50'
                )}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold">{r.name}</h3>
                  <span className="text-lg font-bold text-primary">${r.price}</span>
                </div>
                <RouteDisplay origin={r.origin.name} destination={r.destination.name} />
                <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {r.distance} km
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {r.estimatedTime} min
                  </span>
                  <div className="flex gap-1 ml-auto">
                    {r.vehicleTypes.map(t => (
                      <VehicleTypeBadge key={t} type={t} />
                    ))}
                  </div>
                </div>
              </button>
            ))}
            <Button
              onClick={() => setStep(2)}
              disabled={!selectedRoute}
              className="w-full"
            >
              Continuar
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Select Vehicle Type */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="h-5 w-5" />
              Tipo de Vehiculo
            </CardTitle>
            <CardDescription>Selecciona el tipo de transporte que necesitas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              {vehicleTypes
                .filter(v => route?.vehicleTypes.includes(v.type))
                .map(v => {
                  const driversAvailable = getAvailableDriversForVehicleType(v.type).length
                  return (
                    <button
                      key={v.type}
                      onClick={() => driversAvailable > 0 && setSelectedVehicleType(v.type)}
                      disabled={driversAvailable === 0}
                      className={cn(
                        'p-4 rounded-xl border text-center transition-all',
                        selectedVehicleType === v.type
                          ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                          : driversAvailable > 0
                          ? 'hover:border-primary/50 hover:bg-muted/50'
                          : 'opacity-50 cursor-not-allowed'
                      )}
                    >
                      <div className={cn(
                        'h-14 w-14 rounded-xl flex items-center justify-center mx-auto mb-3',
                        selectedVehicleType === v.type ? 'bg-primary text-primary-foreground' : 'bg-muted'
                      )}>
                        <v.icon className="h-7 w-7" />
                      </div>
                      <p className="font-semibold">{v.label}</p>
                      <p className="text-xs text-muted-foreground">{v.desc}</p>
                      <p className={cn(
                        'text-xs mt-2 font-medium',
                        driversAvailable > 0 ? 'text-green-600' : 'text-red-600'
                      )}>
                        {driversAvailable > 0 ? `${driversAvailable} disponibles` : 'No disponible'}
                      </p>
                    </button>
                  )
                })}
            </div>

            {selectedVehicleType && selectedDriver && selectedVehicle && (
              <div className="p-4 rounded-xl bg-muted/50 border">
                <p className="text-sm font-medium mb-3">Conductor asignado</p>
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-7 w-7 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{selectedDriver.name}</p>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <RatingStars rating={selectedDriver.rating} />
                      <span>{selectedVehicle.brand} {selectedVehicle.model}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                Atras
              </Button>
              <Button
                onClick={() => setStep(3)}
                disabled={!selectedVehicleType}
                className="flex-1"
              >
                Continuar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Date & Time */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Fecha y Hora
            </CardTitle>
            <CardDescription>Cuando deseas realizar tu viaje?</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-2 block">Fecha</Label>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  disabled={(date) => date < new Date()}
                  className="rounded-xl border"
                />
              </div>
              <div>
                <Label className="mb-2 block">Hora</Label>
                <div className="grid grid-cols-3 gap-2">
                  {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'].map(time => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={cn(
                        'px-3 py-2 rounded-lg border text-sm font-medium transition-colors',
                        selectedTime === time
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'hover:border-primary/50 hover:bg-muted/50'
                      )}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                Atras
              </Button>
              <Button onClick={() => setStep(4)} className="flex-1">
                Continuar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Payment */}
      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Metodo de Pago
            </CardTitle>
            <CardDescription>Como deseas pagar tu viaje?</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {paymentMethods.map(p => (
                <button
                  key={p.method}
                  onClick={() => setSelectedPayment(p.method)}
                  className={cn(
                    'p-4 rounded-xl border text-left transition-all',
                    selectedPayment === p.method
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                      : 'hover:border-primary/50 hover:bg-muted/50'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'h-10 w-10 rounded-lg flex items-center justify-center',
                      selectedPayment === p.method ? 'bg-primary text-primary-foreground' : 'bg-muted'
                    )}>
                      <p.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold">{p.label}</p>
                      <p className="text-xs text-muted-foreground">{p.desc}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Summary */}
            <div className="p-4 rounded-xl bg-muted/50 border space-y-3">
              <h4 className="font-semibold">Resumen del viaje</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ruta</span>
                  <span>{route?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Distancia</span>
                  <span>{route?.distance} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tiempo estimado</span>
                  <span>{route?.estimatedTime} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Fecha</span>
                  <span>{format(selectedDate, 'PPP', { locale: es })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Hora</span>
                  <span>{selectedTime}</span>
                </div>
                <div className="border-t pt-2 flex justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="text-xl font-bold text-primary">${route?.price.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(3)} className="flex-1">
                Atras
              </Button>
              <Button
                onClick={handleBooking}
                disabled={!selectedPayment}
                className="flex-1"
              >
                Confirmar Reserva
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

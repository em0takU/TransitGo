'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { useTransport } from '@/lib/transport-context'
import type { Route, VehicleType } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { VehicleTypeBadge, RouteDisplay } from '@/components/transport-ui'
import { Route as RouteIcon, Plus, Search, Edit, Trash2, MapPin, Clock, DollarSign } from 'lucide-react'

const TransportMap = dynamic(
  () => import('@/components/transport-map').then(mod => mod.TransportMap),
  { ssr: false, loading: () => <div className="h-[300px] bg-muted rounded-xl animate-pulse" /> }
)

export function RoutesManagement() {
  const { routes, addRoute, updateRoute, deleteRoute } = useTransport()
  const [search, setSearch] = useState('')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingRoute, setEditingRoute] = useState<Route | null>(null)
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    originName: '',
    originLat: 19.4326,
    originLng: -99.1332,
    destinationName: '',
    destinationLat: 19.4326,
    destinationLng: -99.1332,
    distance: 10,
    estimatedTime: 30,
    price: 150,
    vehicleTypes: ['car'] as VehicleType[],
  })

  const filteredRoutes = routes.filter(route =>
    route.name.toLowerCase().includes(search.toLowerCase()) ||
    route.origin.name.toLowerCase().includes(search.toLowerCase()) ||
    route.destination.name.toLowerCase().includes(search.toLowerCase())
  )

  const resetForm = () => {
    setFormData({
      name: '',
      originName: '',
      originLat: 19.4326,
      originLng: -99.1332,
      destinationName: '',
      destinationLat: 19.4326,
      destinationLng: -99.1332,
      distance: 10,
      estimatedTime: 30,
      price: 150,
      vehicleTypes: ['car'],
    })
    setEditingRoute(null)
  }

  const handleSubmit = () => {
    const routeData = {
      name: formData.name,
      origin: { name: formData.originName, lat: formData.originLat, lng: formData.originLng },
      destination: { name: formData.destinationName, lat: formData.destinationLat, lng: formData.destinationLng },
      waypoints: [],
      distance: formData.distance,
      estimatedTime: formData.estimatedTime,
      price: formData.price,
      vehicleTypes: formData.vehicleTypes,
    }

    if (editingRoute) {
      updateRoute(editingRoute.id, routeData)
    } else {
      addRoute(routeData)
    }
    setIsAddDialogOpen(false)
    resetForm()
  }

  const handleEdit = (route: Route) => {
    setEditingRoute(route)
    setFormData({
      name: route.name,
      originName: route.origin.name,
      originLat: route.origin.lat,
      originLng: route.origin.lng,
      destinationName: route.destination.name,
      destinationLat: route.destination.lat,
      destinationLng: route.destination.lng,
      distance: route.distance,
      estimatedTime: route.estimatedTime,
      price: route.price,
      vehicleTypes: route.vehicleTypes,
    })
    setIsAddDialogOpen(true)
  }

  const toggleVehicleType = (type: VehicleType) => {
    setFormData(prev => ({
      ...prev,
      vehicleTypes: prev.vehicleTypes.includes(type)
        ? prev.vehicleTypes.filter(t => t !== type)
        : [...prev.vehicleTypes, type],
    }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Rutas</h2>
          <p className="text-muted-foreground">Gestiona las rutas de transporte disponibles</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={(open) => { setIsAddDialogOpen(open); if (!open) resetForm() }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Ruta
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingRoute ? 'Editar' : 'Nueva'} Ruta</DialogTitle>
              <DialogDescription>
                {editingRoute ? 'Modifica los datos de la ruta' : 'Ingresa los datos de la nueva ruta'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
              <div className="space-y-2">
                <Label>Nombre de la ruta</Label>
                <Input
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Centro - Aeropuerto"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <p className="font-medium text-sm">Origen</p>
                  <div className="space-y-2">
                    <Label className="text-xs">Nombre del lugar</Label>
                    <Input
                      value={formData.originName}
                      onChange={e => setFormData({ ...formData, originName: e.target.value })}
                      placeholder="Plaza Central"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Latitud</Label>
                      <Input
                        type="number"
                        step="0.0001"
                        value={formData.originLat}
                        onChange={e => setFormData({ ...formData, originLat: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Longitud</Label>
                      <Input
                        type="number"
                        step="0.0001"
                        value={formData.originLng}
                        onChange={e => setFormData({ ...formData, originLng: parseFloat(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="font-medium text-sm">Destino</p>
                  <div className="space-y-2">
                    <Label className="text-xs">Nombre del lugar</Label>
                    <Input
                      value={formData.destinationName}
                      onChange={e => setFormData({ ...formData, destinationName: e.target.value })}
                      placeholder="Aeropuerto"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Latitud</Label>
                      <Input
                        type="number"
                        step="0.0001"
                        value={formData.destinationLat}
                        onChange={e => setFormData({ ...formData, destinationLat: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Longitud</Label>
                      <Input
                        type="number"
                        step="0.0001"
                        value={formData.destinationLng}
                        onChange={e => setFormData({ ...formData, destinationLng: parseFloat(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Distancia (km)</Label>
                  <Input
                    type="number"
                    value={formData.distance}
                    onChange={e => setFormData({ ...formData, distance: parseFloat(e.target.value) })}
                    min={0}
                    step={0.1}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tiempo estimado (min)</Label>
                  <Input
                    type="number"
                    value={formData.estimatedTime}
                    onChange={e => setFormData({ ...formData, estimatedTime: parseInt(e.target.value) })}
                    min={1}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Precio ($)</Label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                    min={0}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Tipos de vehiculo permitidos</Label>
                <div className="flex gap-4">
                  {(['car', 'bus', 'truck'] as VehicleType[]).map(type => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={formData.vehicleTypes.includes(type)}
                        onCheckedChange={() => toggleVehicleType(type)}
                      />
                      <VehicleTypeBadge type={type} />
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); resetForm() }}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.name || !formData.originName || !formData.destinationName || formData.vehicleTypes.length === 0}>
                {editingRoute ? 'Guardar Cambios' : 'Agregar'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar rutas..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Routes List */}
        <div className="space-y-4">
          {filteredRoutes.map(route => (
            <Card
              key={route.id}
              className={`cursor-pointer transition-all ${selectedRoute?.id === route.id ? 'ring-2 ring-primary' : 'hover:shadow-lg'}`}
              onClick={() => setSelectedRoute(route)}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">{route.name}</h3>
                    <div className="flex gap-1 mt-1">
                      {route.vehicleTypes.map(type => (
                        <VehicleTypeBadge key={type} type={type} />
                      ))}
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-primary">${route.price}</span>
                </div>

                <RouteDisplay origin={route.origin.name} destination={route.destination.name} />

                <div className="flex items-center gap-6 mt-4 pt-4 border-t text-sm">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {route.distance} km
                  </span>
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {route.estimatedTime} min
                  </span>
                </div>

                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="flex-1" onClick={(e) => { e.stopPropagation(); handleEdit(route) }}>
                    <Edit className="h-4 w-4 mr-1" />
                    Editar
                  </Button>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={(e) => { e.stopPropagation(); deleteRoute(route.id) }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredRoutes.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <RouteIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No se encontraron rutas</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Map Preview */}
        <Card className="lg:sticky lg:top-4 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Vista Previa del Mapa
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedRoute ? (
              <TransportMap
                origin={selectedRoute.origin}
                destination={selectedRoute.destination}
                waypoints={selectedRoute.waypoints}
                showRoute={true}
                height="400px"
              />
            ) : (
              <div className="h-[400px] bg-muted rounded-xl flex items-center justify-center">
                <p className="text-muted-foreground">Selecciona una ruta para ver el mapa</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

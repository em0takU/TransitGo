'use client'

import { useState } from 'react'
import { useTransport } from '@/lib/transport-context'
import type { Vehicle, VehicleType } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { StatusBadge, VehicleIcon, VehicleTypeBadge } from '@/components/transport-ui'
import { Car, Bus, Truck, Plus, Search, Edit, Trash2, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

export function VehiclesManagement() {
  const { vehicles, drivers, addVehicle, updateVehicle, deleteVehicle } = useTransport()
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)

  const [formData, setFormData] = useState({
    type: 'car' as VehicleType,
    plate: '',
    brand: '',
    model: '',
    color: '',
    capacity: 4,
    status: 'active' as Vehicle['status'],
  })

  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = vehicle.plate.toLowerCase().includes(search.toLowerCase()) ||
      vehicle.brand.toLowerCase().includes(search.toLowerCase()) ||
      vehicle.model.toLowerCase().includes(search.toLowerCase())
    const matchesType = filterType === 'all' || vehicle.type === filterType
    const matchesStatus = filterStatus === 'all' || vehicle.status === filterStatus
    return matchesSearch && matchesType && matchesStatus
  })

  const resetForm = () => {
    setFormData({ type: 'car', plate: '', brand: '', model: '', color: '', capacity: 4, status: 'active' })
    setEditingVehicle(null)
  }

  const handleSubmit = () => {
    if (editingVehicle) {
      updateVehicle(editingVehicle.id, formData)
    } else {
      addVehicle(formData)
    }
    setIsAddDialogOpen(false)
    resetForm()
  }

  const handleEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle)
    setFormData({
      type: vehicle.type,
      plate: vehicle.plate,
      brand: vehicle.brand,
      model: vehicle.model,
      color: vehicle.color,
      capacity: vehicle.capacity,
      status: vehicle.status,
    })
    setIsAddDialogOpen(true)
  }

  const getAssignedDriver = (vehicleId: string) => {
    return drivers.find(d => d.vehicleId === vehicleId)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Vehiculos</h2>
          <p className="text-muted-foreground">Administra tu flota de vehiculos</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={(open) => { setIsAddDialogOpen(open); if (!open) resetForm() }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Vehiculo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingVehicle ? 'Editar' : 'Nuevo'} Vehiculo</DialogTitle>
              <DialogDescription>
                {editingVehicle ? 'Modifica los datos del vehiculo' : 'Ingresa los datos del nuevo vehiculo'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select value={formData.type} onValueChange={(v: VehicleType) => setFormData({ ...formData, type: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="car">Auto</SelectItem>
                      <SelectItem value="bus">Autobus</SelectItem>
                      <SelectItem value="truck">Camion</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Placa</Label>
                  <Input
                    value={formData.plate}
                    onChange={e => setFormData({ ...formData, plate: e.target.value.toUpperCase() })}
                    placeholder="ABC-123"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Marca</Label>
                  <Input
                    value={formData.brand}
                    onChange={e => setFormData({ ...formData, brand: e.target.value })}
                    placeholder="Toyota"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Modelo</Label>
                  <Input
                    value={formData.model}
                    onChange={e => setFormData({ ...formData, model: e.target.value })}
                    placeholder="Corolla"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Color</Label>
                  <Input
                    value={formData.color}
                    onChange={e => setFormData({ ...formData, color: e.target.value })}
                    placeholder="Blanco"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Capacidad</Label>
                  <Input
                    type="number"
                    value={formData.capacity}
                    onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
                    min={1}
                    max={50}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Estado</Label>
                  <Select value={formData.status} onValueChange={(v: Vehicle['status']) => setFormData({ ...formData, status: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Activo</SelectItem>
                      <SelectItem value="maintenance">Mantenimiento</SelectItem>
                      <SelectItem value="inactive">Inactivo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); resetForm() }}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.plate || !formData.brand || !formData.model}>
                {editingVehicle ? 'Guardar Cambios' : 'Agregar'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por placa, marca o modelo..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="car">Autos</SelectItem>
                <SelectItem value="bus">Autobuses</SelectItem>
                <SelectItem value="truck">Camiones</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="active">Activos</SelectItem>
                <SelectItem value="maintenance">Mantenimiento</SelectItem>
                <SelectItem value="inactive">Inactivos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Vehicles Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredVehicles.map(vehicle => {
          const assignedDriver = getAssignedDriver(vehicle.id)
          return (
            <Card key={vehicle.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={cn(
                    'h-14 w-14 rounded-xl flex items-center justify-center',
                    vehicle.type === 'car' ? 'bg-blue-100 text-blue-600' :
                    vehicle.type === 'bus' ? 'bg-green-100 text-green-600' :
                    'bg-orange-100 text-orange-600'
                  )}>
                    <VehicleIcon type={vehicle.type} className="h-7 w-7" />
                  </div>
                  <StatusBadge status={vehicle.status} type="vehicle" />
                </div>

                <div className="mb-4">
                  <p className="font-semibold">{vehicle.brand} {vehicle.model}</p>
                  <p className="text-2xl font-bold font-mono">{vehicle.plate}</p>
                </div>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Color</span>
                    <span className="font-medium">{vehicle.color}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Capacidad</span>
                    <span className="font-medium flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {vehicle.capacity}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Conductor</span>
                    <span className="font-medium">
                      {assignedDriver ? assignedDriver.name.split(' ')[0] : 'Sin asignar'}
                    </span>
                  </div>
                </div>

                <VehicleTypeBadge type={vehicle.type} />

                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => handleEdit(vehicle)}>
                    <Edit className="h-4 w-4 mr-1" />
                    Editar
                  </Button>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => deleteVehicle(vehicle.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredVehicles.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No se encontraron vehiculos</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

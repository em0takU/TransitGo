'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useTransport } from '@/lib/transport-context'
import { 
  Car, Users, MapPin, LayoutDashboard, AlertTriangle, FileText, 
  Menu, X, LogOut, ChevronRight, TrendingUp, Clock, DollarSign,
  Plus, Search, Filter, MoreHorizontal, Edit, Trash2, Eye,
  CheckCircle, XCircle, MessageSquare, Bus, Truck, Navigation
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuTrigger, DropdownMenuSeparator 
} from '@/components/ui/dropdown-menu'
import { VehicleTypeBadge, StatusBadge, RatingStars, PriorityBadge, StatCard } from '@/components/transport-ui'
import { TransportMap } from '@/components/transport-map'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Driver, Vehicle, Route, VehicleType } from '@/lib/types'

export function AdminApp() {
  const { 
    drivers, vehicles, routes, trips, complaints, reports,
    addDriver, updateDriver, deleteDriver,
    addVehicle, updateVehicle, deleteVehicle,
    addRoute, updateRoute, deleteRoute,
    updateComplaint, updateReport,
    getDriverById, getVehicleById, getRouteById
  } = useTransport()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('dashboard')
  const [searchQuery, setSearchQuery] = useState('')

  // Dialog states
  const [showDriverDialog, setShowDriverDialog] = useState(false)
  const [showVehicleDialog, setShowVehicleDialog] = useState(false)
  const [showRouteDialog, setShowRouteDialog] = useState(false)
  const [showComplaintDialog, setShowComplaintDialog] = useState(false)
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)
  const [editingRoute, setEditingRoute] = useState<Route | null>(null)
  const [selectedComplaint, setSelectedComplaint] = useState<string | null>(null)
  const [complaintResponse, setComplaintResponse] = useState('')

  // Form states
  const [driverForm, setDriverForm] = useState({
    name: '', phone: '', email: '', vehicleId: '', status: 'available' as const
  })
  const [vehicleForm, setVehicleForm] = useState({
    type: 'car' as VehicleType, plate: '', model: '', brand: '', color: '', capacity: 4, status: 'active' as const
  })
  const [routeForm, setRouteForm] = useState({
    name: '', originName: '', originLat: '', originLng: '', 
    destName: '', destLat: '', destLng: '', 
    distance: '', estimatedTime: '', price: '', vehicleTypes: [] as VehicleType[]
  })

  // Stats
  const totalTrips = trips.length
  const activeTrips = trips.filter(t => t.status === 'in_progress').length
  const totalRevenue = trips.filter(t => t.paymentStatus === 'paid').reduce((sum, t) => sum + t.price, 0)
  const openComplaints = complaints.filter(c => c.status === 'open').length

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'drivers', label: 'Conductores', icon: Users, badge: drivers.length },
    { id: 'vehicles', label: 'Vehiculos', icon: Car, badge: vehicles.length },
    { id: 'routes', label: 'Rutas', icon: MapPin, badge: routes.length },
    { id: 'trips', label: 'Viajes', icon: Clock, badge: trips.length },
    { id: 'complaints', label: 'Quejas', icon: AlertTriangle, badge: openComplaints },
    { id: 'reports', label: 'Reportes', icon: FileText, badge: reports.filter(r => r.status === 'pending').length },
  ]

  const handleSaveDriver = () => {
    if (editingDriver) {
      updateDriver(editingDriver.id, driverForm)
    } else {
      addDriver({ ...driverForm, photo: '', rating: 5 })
    }
    setShowDriverDialog(false)
    setEditingDriver(null)
    setDriverForm({ name: '', phone: '', email: '', vehicleId: '', status: 'available' })
  }

  const handleSaveVehicle = () => {
    if (editingVehicle) {
      updateVehicle(editingVehicle.id, vehicleForm)
    } else {
      addVehicle(vehicleForm)
    }
    setShowVehicleDialog(false)
    setEditingVehicle(null)
    setVehicleForm({ type: 'car', plate: '', model: '', brand: '', color: '', capacity: 4, status: 'active' })
  }

  const handleSaveRoute = () => {
    const routeData = {
      name: routeForm.name,
      origin: { name: routeForm.originName, lat: parseFloat(routeForm.originLat), lng: parseFloat(routeForm.originLng) },
      destination: { name: routeForm.destName, lat: parseFloat(routeForm.destLat), lng: parseFloat(routeForm.destLng) },
      waypoints: [],
      distance: parseFloat(routeForm.distance),
      estimatedTime: parseInt(routeForm.estimatedTime),
      price: parseFloat(routeForm.price),
      vehicleTypes: routeForm.vehicleTypes,
    }
    if (editingRoute) {
      updateRoute(editingRoute.id, routeData)
    } else {
      addRoute(routeData)
    }
    setShowRouteDialog(false)
    setEditingRoute(null)
    setRouteForm({ name: '', originName: '', originLat: '', originLng: '', destName: '', destLat: '', destLng: '', distance: '', estimatedTime: '', price: '', vehicleTypes: [] })
  }

  const handleResolveComplaint = () => {
    if (selectedComplaint && complaintResponse) {
      updateComplaint(selectedComplaint, { 
        status: 'resolved', 
        response: complaintResponse,
        resolvedAt: new Date()
      })
      setShowComplaintDialog(false)
      setSelectedComplaint(null)
      setComplaintResponse('')
    }
  }

  const openEditDriver = (driver: Driver) => {
    setEditingDriver(driver)
    setDriverForm({
      name: driver.name,
      phone: driver.phone,
      email: driver.email,
      vehicleId: driver.vehicleId,
      status: driver.status
    })
    setShowDriverDialog(true)
  }

  const openEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle)
    setVehicleForm({
      type: vehicle.type,
      plate: vehicle.plate,
      model: vehicle.model,
      brand: vehicle.brand,
      color: vehicle.color,
      capacity: vehicle.capacity,
      status: vehicle.status
    })
    setShowVehicleDialog(true)
  }

  const openEditRoute = (route: Route) => {
    setEditingRoute(route)
    setRouteForm({
      name: route.name,
      originName: route.origin.name,
      originLat: route.origin.lat.toString(),
      originLng: route.origin.lng.toString(),
      destName: route.destination.name,
      destLat: route.destination.lat.toString(),
      destLng: route.destination.lng.toString(),
      distance: route.distance.toString(),
      estimatedTime: route.estimatedTime.toString(),
      price: route.price.toString(),
      vehicleTypes: route.vehicleTypes
    })
    setShowRouteDialog(true)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b lg:hidden">
        <div className="flex items-center justify-between px-4 h-16">
          <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2">
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Car className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold">TransitGo Admin</span>
          </div>
          <div className="w-10" />
        </div>
      </header>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 bottom-0 w-72 bg-sidebar z-50 transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:z-30
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-sidebar-primary flex items-center justify-center">
                <Car className="h-5 w-5 text-sidebar-primary-foreground" />
              </div>
              <div>
                <p className="font-bold text-sidebar-foreground">TransitGo</p>
                <p className="text-xs text-sidebar-foreground/60">Panel Admin</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 text-sidebar-foreground">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => { setActiveSection(item.id); setSidebarOpen(false) }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors
                  ${activeSection === item.id 
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground' 
                    : 'text-sidebar-foreground hover:bg-sidebar-accent'
                  }
                `}
              >
                <item.icon className="h-5 w-5" />
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                    item.id === 'complaints' || item.id === 'reports'
                      ? 'bg-destructive text-destructive-foreground'
                      : 'bg-sidebar-accent text-sidebar-accent-foreground'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-sidebar-border">
            <Link href="/">
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
                <LogOut className="h-5 w-5" />
                <span>Salir</span>
              </button>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-72 min-h-screen">
        <div className="p-4 lg:p-8">
          {/* Dashboard */}
          {activeSection === 'dashboard' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <p className="text-muted-foreground">Vista general del sistema</p>
              </div>

              {/* Stats Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Total Viajes" value={totalTrips} icon={Clock} color="blue" />
                <StatCard label="Viajes Activos" value={activeTrips} icon={Navigation} color="green" />
                <StatCard label="Ingresos" value={`$${totalRevenue.toLocaleString()}`} icon={DollarSign} color="purple" />
                <StatCard label="Quejas Abiertas" value={openComplaints} icon={AlertTriangle} color="orange" />
              </div>

              {/* Recent Activity */}
              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Viajes Recientes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {trips.slice(0, 5).map(trip => {
                        const route = getRouteById(trip.routeId)
                        return (
                          <div key={trip.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <StatusBadge status={trip.status} />
                              <div>
                                <p className="font-medium text-sm">{trip.clientName}</p>
                                <p className="text-xs text-muted-foreground">{route?.name}</p>
                              </div>
                            </div>
                            <span className="font-semibold">${trip.price}</span>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Quejas Pendientes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {complaints.filter(c => c.status === 'open').slice(0, 5).map(complaint => (
                        <div key={complaint.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <PriorityBadge priority={complaint.priority} />
                            <div>
                              <p className="font-medium text-sm">{complaint.clientName}</p>
                              <p className="text-xs text-muted-foreground truncate max-w-[200px]">{complaint.description}</p>
                            </div>
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setSelectedComplaint(complaint.id)
                              setShowComplaintDialog(true)
                            }}
                          >
                            Atender
                          </Button>
                        </div>
                      ))}
                      {complaints.filter(c => c.status === 'open').length === 0 && (
                        <p className="text-center text-muted-foreground py-4">No hay quejas pendientes</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Drivers Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Estado de Conductores</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="text-center p-4 rounded-xl bg-green-50 border border-green-200">
                      <p className="text-3xl font-bold text-green-700">
                        {drivers.filter(d => d.status === 'available').length}
                      </p>
                      <p className="text-sm text-green-600">Disponibles</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-orange-50 border border-orange-200">
                      <p className="text-3xl font-bold text-orange-700">
                        {drivers.filter(d => d.status === 'busy').length}
                      </p>
                      <p className="text-sm text-orange-600">Ocupados</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-gray-50 border border-gray-200">
                      <p className="text-3xl font-bold text-gray-700">
                        {drivers.filter(d => d.status === 'offline').length}
                      </p>
                      <p className="text-sm text-gray-600">Desconectados</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Drivers Section */}
          {activeSection === 'drivers' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold">Conductores</h1>
                  <p className="text-muted-foreground">Gestiona los conductores del sistema</p>
                </div>
                <Button onClick={() => setShowDriverDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Conductor
                </Button>
              </div>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Conductor</TableHead>
                        <TableHead>Contacto</TableHead>
                        <TableHead>Vehiculo</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {drivers.map(driver => {
                        const vehicle = getVehicleById(driver.vehicleId)
                        return (
                          <TableRow key={driver.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                  <Users className="h-5 w-5 text-primary" />
                                </div>
                                <span className="font-medium">{driver.name}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <p>{driver.phone}</p>
                                <p className="text-muted-foreground">{driver.email}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              {vehicle ? (
                                <div className="text-sm">
                                  <VehicleTypeBadge type={vehicle.type} />
                                  <p className="text-muted-foreground mt-1">{vehicle.plate}</p>
                                </div>
                              ) : (
                                <span className="text-muted-foreground">Sin asignar</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <RatingStars rating={driver.rating} />
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={driver.status} type="driver" />
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => openEditDriver(driver)}>
                                    <Edit className="h-4 w-4 mr-2" />
                                    Editar
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem 
                                    className="text-destructive"
                                    onClick={() => deleteDriver(driver.id)}
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Eliminar
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Vehicles Section */}
          {activeSection === 'vehicles' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold">Vehiculos</h1>
                  <p className="text-muted-foreground">Gestiona la flota de vehiculos</p>
                </div>
                <Button onClick={() => setShowVehicleDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Vehiculo
                </Button>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {vehicles.map(vehicle => (
                  <Card key={vehicle.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                          {vehicle.type === 'car' && <Car className="h-6 w-6 text-primary" />}
                          {vehicle.type === 'bus' && <Bus className="h-6 w-6 text-primary" />}
                          {vehicle.type === 'truck' && <Truck className="h-6 w-6 text-primary" />}
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditVehicle(vehicle)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => deleteVehicle(vehicle.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <VehicleTypeBadge type={vehicle.type} />
                          <StatusBadge status={vehicle.status} type="vehicle" />
                        </div>
                        <p className="font-semibold">{vehicle.brand} {vehicle.model}</p>
                        <p className="text-sm text-muted-foreground">Placa: {vehicle.plate}</p>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Color: {vehicle.color}</span>
                          <span className="text-muted-foreground">Cap: {vehicle.capacity}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Routes Section */}
          {activeSection === 'routes' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold">Rutas</h1>
                  <p className="text-muted-foreground">Configura las rutas disponibles</p>
                </div>
                <Button onClick={() => setShowRouteDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva Ruta
                </Button>
              </div>

              <div className="grid lg:grid-cols-2 gap-4">
                {routes.map(route => (
                  <Card key={route.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold">{route.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {route.distance} km - {route.estimatedTime} min
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-primary">${route.price}</span>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEditRoute(route)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-destructive"
                                onClick={() => deleteRoute(route.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm">
                          <div className="h-2 w-2 rounded-full bg-green-500" />
                          <span>{route.origin.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <div className="h-2 w-2 rounded-full bg-red-500" />
                          <span>{route.destination.name}</span>
                        </div>
                        <div className="flex gap-2 mt-2">
                          {route.vehicleTypes.map(type => (
                            <VehicleTypeBadge key={type} type={type} />
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Trips Section */}
          {activeSection === 'trips' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold">Viajes</h1>
                <p className="text-muted-foreground">Historial y seguimiento de viajes</p>
              </div>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Cliente</TableHead>
                        <TableHead>Ruta</TableHead>
                        <TableHead>Conductor</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Pago</TableHead>
                        <TableHead>Precio</TableHead>
                        <TableHead>Fecha</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {trips.map(trip => {
                        const route = getRouteById(trip.routeId)
                        const driver = getDriverById(trip.driverId)
                        return (
                          <TableRow key={trip.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{trip.clientName}</p>
                                <p className="text-xs text-muted-foreground">{trip.clientPhone}</p>
                              </div>
                            </TableCell>
                            <TableCell>{route?.name || '-'}</TableCell>
                            <TableCell>{driver?.name || 'Sin asignar'}</TableCell>
                            <TableCell>
                              <StatusBadge status={trip.status} />
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={trip.paymentStatus} type="payment" />
                            </TableCell>
                            <TableCell className="font-semibold">${trip.price}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {format(trip.scheduledAt, "d MMM HH:mm", { locale: es })}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Complaints Section */}
          {activeSection === 'complaints' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold">Quejas</h1>
                <p className="text-muted-foreground">Atiende las quejas de los clientes</p>
              </div>

              <Tabs defaultValue="open">
                <TabsList>
                  <TabsTrigger value="open">Abiertas ({complaints.filter(c => c.status === 'open').length})</TabsTrigger>
                  <TabsTrigger value="in_progress">En proceso ({complaints.filter(c => c.status === 'in_progress').length})</TabsTrigger>
                  <TabsTrigger value="resolved">Resueltas ({complaints.filter(c => c.status === 'resolved').length})</TabsTrigger>
                </TabsList>

                {['open', 'in_progress', 'resolved'].map(status => (
                  <TabsContent key={status} value={status} className="space-y-4">
                    {complaints.filter(c => c.status === status).map(complaint => (
                      <Card key={complaint.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <PriorityBadge priority={complaint.priority} />
                                <Badge variant="outline">{complaint.type}</Badge>
                              </div>
                              <p className="font-medium">{complaint.clientName}</p>
                              <p className="text-sm text-muted-foreground">{complaint.description}</p>
                              {complaint.response && (
                                <div className="mt-2 p-3 bg-muted rounded-lg">
                                  <p className="text-xs text-muted-foreground mb-1">Respuesta:</p>
                                  <p className="text-sm">{complaint.response}</p>
                                </div>
                              )}
                              <p className="text-xs text-muted-foreground">
                                {format(complaint.createdAt, "d 'de' MMMM, HH:mm", { locale: es })}
                              </p>
                            </div>
                            {complaint.status === 'open' && (
                              <Button 
                                onClick={() => {
                                  setSelectedComplaint(complaint.id)
                                  setShowComplaintDialog(true)
                                }}
                              >
                                <MessageSquare className="h-4 w-4 mr-2" />
                                Responder
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    {complaints.filter(c => c.status === status).length === 0 && (
                      <Card>
                        <CardContent className="py-12 text-center">
                          <CheckCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                          <p className="text-muted-foreground">No hay quejas en esta categoria</p>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          )}

          {/* Reports Section */}
          {activeSection === 'reports' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold">Reportes</h1>
                <p className="text-muted-foreground">Incidentes y reportes del sistema</p>
              </div>

              <div className="space-y-4">
                {reports.map(report => {
                  const driver = report.driverId ? getDriverById(report.driverId) : null
                  return (
                    <Card key={report.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Badge variant={report.type === 'accident' ? 'destructive' : 'secondary'}>
                                {report.type === 'incident' && 'Incidente'}
                                {report.type === 'accident' && 'Accidente'}
                                {report.type === 'technical' && 'Tecnico'}
                                {report.type === 'other' && 'Otro'}
                              </Badge>
                              <StatusBadge status={report.status} type="report" />
                            </div>
                            <p className="text-sm">{report.description}</p>
                            {driver && (
                              <p className="text-xs text-muted-foreground">Conductor: {driver.name}</p>
                            )}
                            <p className="text-xs text-muted-foreground">
                              {format(report.createdAt, "d 'de' MMMM, HH:mm", { locale: es })}
                            </p>
                          </div>
                          {report.status === 'pending' && (
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => updateReport(report.id, { status: 'reviewed' })}
                              >
                                Revisar
                              </Button>
                              <Button 
                                size="sm"
                                onClick={() => updateReport(report.id, { status: 'resolved' })}
                              >
                                Resolver
                              </Button>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Driver Dialog */}
      <Dialog open={showDriverDialog} onOpenChange={setShowDriverDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingDriver ? 'Editar Conductor' : 'Nuevo Conductor'}</DialogTitle>
            <DialogDescription>
              {editingDriver ? 'Modifica los datos del conductor' : 'Agrega un nuevo conductor al sistema'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nombre completo</Label>
              <Input 
                value={driverForm.name}
                onChange={(e) => setDriverForm({ ...driverForm, name: e.target.value })}
                placeholder="Juan Perez"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Telefono</Label>
                <Input 
                  value={driverForm.phone}
                  onChange={(e) => setDriverForm({ ...driverForm, phone: e.target.value })}
                  placeholder="+52 555 123 4567"
                />
              </div>
              <div>
                <Label>Email</Label>
                <Input 
                  value={driverForm.email}
                  onChange={(e) => setDriverForm({ ...driverForm, email: e.target.value })}
                  placeholder="email@ejemplo.com"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Vehiculo</Label>
                <Select value={driverForm.vehicleId} onValueChange={(v) => setDriverForm({ ...driverForm, vehicleId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map(v => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.brand} {v.model} - {v.plate}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Estado</Label>
                <Select value={driverForm.status} onValueChange={(v: 'available' | 'busy' | 'offline') => setDriverForm({ ...driverForm, status: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Disponible</SelectItem>
                    <SelectItem value="busy">Ocupado</SelectItem>
                    <SelectItem value="offline">Desconectado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowDriverDialog(false); setEditingDriver(null) }}>
              Cancelar
            </Button>
            <Button onClick={handleSaveDriver}>
              {editingDriver ? 'Guardar cambios' : 'Agregar conductor'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Vehicle Dialog */}
      <Dialog open={showVehicleDialog} onOpenChange={setShowVehicleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingVehicle ? 'Editar Vehiculo' : 'Nuevo Vehiculo'}</DialogTitle>
            <DialogDescription>
              {editingVehicle ? 'Modifica los datos del vehiculo' : 'Agrega un nuevo vehiculo a la flota'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipo</Label>
                <Select value={vehicleForm.type} onValueChange={(v: VehicleType) => setVehicleForm({ ...vehicleForm, type: v })}>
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
              <div>
                <Label>Placa</Label>
                <Input 
                  value={vehicleForm.plate}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, plate: e.target.value })}
                  placeholder="ABC-123"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Marca</Label>
                <Input 
                  value={vehicleForm.brand}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, brand: e.target.value })}
                  placeholder="Toyota"
                />
              </div>
              <div>
                <Label>Modelo</Label>
                <Input 
                  value={vehicleForm.model}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })}
                  placeholder="Corolla"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Color</Label>
                <Input 
                  value={vehicleForm.color}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, color: e.target.value })}
                  placeholder="Blanco"
                />
              </div>
              <div>
                <Label>Capacidad</Label>
                <Input 
                  type="number"
                  value={vehicleForm.capacity}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, capacity: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <Label>Estado</Label>
                <Select value={vehicleForm.status} onValueChange={(v: 'active' | 'maintenance' | 'inactive') => setVehicleForm({ ...vehicleForm, status: v })}>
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
            <Button variant="outline" onClick={() => { setShowVehicleDialog(false); setEditingVehicle(null) }}>
              Cancelar
            </Button>
            <Button onClick={handleSaveVehicle}>
              {editingVehicle ? 'Guardar cambios' : 'Agregar vehiculo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Route Dialog */}
      <Dialog open={showRouteDialog} onOpenChange={setShowRouteDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingRoute ? 'Editar Ruta' : 'Nueva Ruta'}</DialogTitle>
            <DialogDescription>
              {editingRoute ? 'Modifica los datos de la ruta' : 'Configura una nueva ruta'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nombre de la ruta</Label>
              <Input 
                value={routeForm.name}
                onChange={(e) => setRouteForm({ ...routeForm, name: e.target.value })}
                placeholder="Centro - Aeropuerto"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <p className="text-sm font-medium text-green-600">Origen</p>
                <div>
                  <Label>Nombre</Label>
                  <Input 
                    value={routeForm.originName}
                    onChange={(e) => setRouteForm({ ...routeForm, originName: e.target.value })}
                    placeholder="Plaza Central"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Latitud</Label>
                    <Input 
                      value={routeForm.originLat}
                      onChange={(e) => setRouteForm({ ...routeForm, originLat: e.target.value })}
                      placeholder="19.4326"
                    />
                  </div>
                  <div>
                    <Label>Longitud</Label>
                    <Input 
                      value={routeForm.originLng}
                      onChange={(e) => setRouteForm({ ...routeForm, originLng: e.target.value })}
                      placeholder="-99.1332"
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <p className="text-sm font-medium text-red-600">Destino</p>
                <div>
                  <Label>Nombre</Label>
                  <Input 
                    value={routeForm.destName}
                    onChange={(e) => setRouteForm({ ...routeForm, destName: e.target.value })}
                    placeholder="Aeropuerto"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Latitud</Label>
                    <Input 
                      value={routeForm.destLat}
                      onChange={(e) => setRouteForm({ ...routeForm, destLat: e.target.value })}
                      placeholder="19.4363"
                    />
                  </div>
                  <div>
                    <Label>Longitud</Label>
                    <Input 
                      value={routeForm.destLng}
                      onChange={(e) => setRouteForm({ ...routeForm, destLng: e.target.value })}
                      placeholder="-99.0721"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Distancia (km)</Label>
                <Input 
                  type="number"
                  value={routeForm.distance}
                  onChange={(e) => setRouteForm({ ...routeForm, distance: e.target.value })}
                  placeholder="12.5"
                />
              </div>
              <div>
                <Label>Tiempo (min)</Label>
                <Input 
                  type="number"
                  value={routeForm.estimatedTime}
                  onChange={(e) => setRouteForm({ ...routeForm, estimatedTime: e.target.value })}
                  placeholder="35"
                />
              </div>
              <div>
                <Label>Precio ($)</Label>
                <Input 
                  type="number"
                  value={routeForm.price}
                  onChange={(e) => setRouteForm({ ...routeForm, price: e.target.value })}
                  placeholder="180"
                />
              </div>
            </div>
            <div>
              <Label>Tipos de vehiculo permitidos</Label>
              <div className="flex gap-4 mt-2">
                {(['car', 'bus', 'truck'] as VehicleType[]).map(type => (
                  <label key={type} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={routeForm.vehicleTypes.includes(type)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setRouteForm({ ...routeForm, vehicleTypes: [...routeForm.vehicleTypes, type] })
                        } else {
                          setRouteForm({ ...routeForm, vehicleTypes: routeForm.vehicleTypes.filter(t => t !== type) })
                        }
                      }}
                      className="rounded"
                    />
                    <VehicleTypeBadge type={type} />
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowRouteDialog(false); setEditingRoute(null) }}>
              Cancelar
            </Button>
            <Button onClick={handleSaveRoute}>
              {editingRoute ? 'Guardar cambios' : 'Agregar ruta'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Complaint Response Dialog */}
      <Dialog open={showComplaintDialog} onOpenChange={setShowComplaintDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Responder Queja</DialogTitle>
            <DialogDescription>
              Escribe una respuesta para el cliente
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedComplaint && (() => {
              const complaint = complaints.find(c => c.id === selectedComplaint)
              return complaint ? (
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <PriorityBadge priority={complaint.priority} />
                    <span className="font-medium">{complaint.clientName}</span>
                  </div>
                  <p className="text-sm">{complaint.description}</p>
                </div>
              ) : null
            })()}
            <div>
              <Label>Tu respuesta</Label>
              <Textarea 
                value={complaintResponse}
                onChange={(e) => setComplaintResponse(e.target.value)}
                placeholder="Escribe tu respuesta..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowComplaintDialog(false); setSelectedComplaint(null) }}>
              Cancelar
            </Button>
            <Button onClick={handleResolveComplaint} disabled={!complaintResponse}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Resolver queja
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

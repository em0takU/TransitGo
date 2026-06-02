'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useTransport } from '@/lib/transport-context'
import { Car, Users, MapPin, Route, AlertCircle, FileText, BarChart3, Settings, Menu, X, ChevronRight, LogOut, Bell, Search, TrendingUp, TrendingDown, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatCard } from '@/components/transport-ui'
import { DriversManagement } from './drivers-management'
import { VehiclesManagement } from './vehicles-management'
import { RoutesManagement } from './routes-management'
import { TripsManagement } from './trips-management'
import { ComplaintsManagement } from './complaints-management'
import { ReportsManagement } from './reports-management'
import { cn } from '@/lib/utils'

type TabId = 'dashboard' | 'drivers' | 'vehicles' | 'routes' | 'trips' | 'complaints' | 'reports'

export function AdminDashboard() {
  const { drivers, vehicles, routes, trips, complaints, reports } = useTransport()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')

  const openComplaints = complaints.filter(c => c.status === 'open' || c.status === 'in_progress').length
  const pendingReports = reports.filter(r => r.status === 'pending').length
  const activeTrips = trips.filter(t => t.status === 'in_progress').length
  const availableDrivers = drivers.filter(d => d.status === 'available').length

  const menuItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: BarChart3 },
    { id: 'drivers' as const, label: 'Conductores', icon: Users, badge: availableDrivers },
    { id: 'vehicles' as const, label: 'Vehiculos', icon: Car },
    { id: 'routes' as const, label: 'Rutas', icon: Route },
    { id: 'trips' as const, label: 'Viajes', icon: MapPin, badge: activeTrips },
    { id: 'complaints' as const, label: 'Quejas', icon: AlertCircle, badge: openComplaints, badgeColor: 'destructive' },
    { id: 'reports' as const, label: 'Reportes', icon: FileText, badge: pendingReports },
  ]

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
            <span className="font-bold">Admin</span>
          </div>
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            {(openComplaints + pendingReports) > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                {openComplaints + pendingReports}
              </span>
            )}
          </Button>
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

          {/* Search */}
          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sidebar-foreground/50" />
              <Input 
                placeholder="Buscar..." 
                className="pl-9 bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-sidebar-foreground/50"
              />
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
            {menuItems.map(item => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setSidebarOpen(false) }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors
                  ${activeTab === item.id 
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground' 
                    : 'text-sidebar-foreground hover:bg-sidebar-accent'
                  }
                `}
              >
                <item.icon className="h-5 w-5" />
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={cn(
                    'px-2 py-0.5 text-xs font-medium rounded-full',
                    item.badgeColor === 'destructive' 
                      ? 'bg-destructive text-destructive-foreground' 
                      : 'bg-sidebar-accent text-sidebar-accent-foreground'
                  )}>
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-sidebar-border space-y-2">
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
        <div className="max-w-7xl mx-auto p-4 lg:p-8">
          {/* Desktop Header */}
          <div className="hidden lg:flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold">
                {menuItems.find(m => m.id === activeTab)?.label || 'Dashboard'}
              </h1>
              <p className="text-muted-foreground">
                Gestiona todos los aspectos de tu flota de transporte
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {(openComplaints + pendingReports) > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                    {openComplaints + pendingReports}
                  </span>
                )}
              </Button>
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                <Settings className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
          </div>

          {/* Content */}
          {activeTab === 'dashboard' && <DashboardOverview />}
          {activeTab === 'drivers' && <DriversManagement />}
          {activeTab === 'vehicles' && <VehiclesManagement />}
          {activeTab === 'routes' && <RoutesManagement />}
          {activeTab === 'trips' && <TripsManagement />}
          {activeTab === 'complaints' && <ComplaintsManagement />}
          {activeTab === 'reports' && <ReportsManagement />}
        </div>
      </main>
    </div>
  )
}

function DashboardOverview() {
  const { drivers, vehicles, routes, trips, complaints, reports } = useTransport()

  const activeTrips = trips.filter(t => t.status === 'in_progress').length
  const completedToday = trips.filter(t => {
    const today = new Date()
    const tripDate = new Date(t.completedAt || t.createdAt)
    return t.status === 'completed' && 
      tripDate.getDate() === today.getDate() &&
      tripDate.getMonth() === today.getMonth()
  }).length
  const revenue = trips.filter(t => t.paymentStatus === 'paid').reduce((sum, t) => sum + t.price, 0)
  const openComplaints = complaints.filter(c => c.status === 'open').length

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Viajes Activos"
          value={activeTrips}
          icon={MapPin}
          color="blue"
          trend={{ value: 12, positive: true }}
        />
        <StatCard
          label="Conductores Disponibles"
          value={drivers.filter(d => d.status === 'available').length}
          icon={Users}
          color="green"
        />
        <StatCard
          label="Ingresos del Mes"
          value={`$${revenue.toLocaleString()}`}
          icon={TrendingUp}
          color="purple"
          trend={{ value: 8, positive: true }}
        />
        <StatCard
          label="Quejas Pendientes"
          value={openComplaints}
          icon={AlertCircle}
          color="orange"
          trend={openComplaints > 0 ? { value: openComplaints, positive: false } : undefined}
        />
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Trips */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Viajes Recientes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {trips.slice(0, 5).map(trip => {
              const route = routes.find(r => r.id === trip.routeId)
              const driver = drivers.find(d => d.id === trip.driverId)
              return (
                <div key={trip.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'h-10 w-10 rounded-lg flex items-center justify-center',
                      trip.status === 'in_progress' ? 'bg-blue-100 text-blue-600' :
                      trip.status === 'completed' ? 'bg-green-100 text-green-600' :
                      trip.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                      'bg-yellow-100 text-yellow-600'
                    )}>
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{route?.name}</p>
                      <p className="text-sm text-muted-foreground">{driver?.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">${trip.price}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {trip.status.replace('_', ' ')}
                    </p>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Fleet Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="h-5 w-5" />
              Estado de la Flota
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Drivers Status */}
            <div>
              <p className="text-sm font-medium mb-3">Conductores</p>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-green-50 text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {drivers.filter(d => d.status === 'available').length}
                  </p>
                  <p className="text-xs text-green-600">Disponibles</p>
                </div>
                <div className="p-3 rounded-lg bg-orange-50 text-center">
                  <p className="text-2xl font-bold text-orange-600">
                    {drivers.filter(d => d.status === 'busy').length}
                  </p>
                  <p className="text-xs text-orange-600">Ocupados</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50 text-center">
                  <p className="text-2xl font-bold text-gray-600">
                    {drivers.filter(d => d.status === 'offline').length}
                  </p>
                  <p className="text-xs text-gray-600">Desconectados</p>
                </div>
              </div>
            </div>

            {/* Vehicles Status */}
            <div>
              <p className="text-sm font-medium mb-3">Vehiculos</p>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-green-50 text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {vehicles.filter(v => v.status === 'active').length}
                  </p>
                  <p className="text-xs text-green-600">Activos</p>
                </div>
                <div className="p-3 rounded-lg bg-yellow-50 text-center">
                  <p className="text-2xl font-bold text-yellow-600">
                    {vehicles.filter(v => v.status === 'maintenance').length}
                  </p>
                  <p className="text-xs text-yellow-600">Mantenimiento</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50 text-center">
                  <p className="text-2xl font-bold text-gray-600">
                    {vehicles.filter(v => v.status === 'inactive').length}
                  </p>
                  <p className="text-xs text-gray-600">Inactivos</p>
                </div>
              </div>
            </div>

            {/* Issues Summary */}
            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-destructive" />
                <div>
                  <p className="font-medium">Atencion Requerida</p>
                  <p className="text-sm text-muted-foreground">
                    {complaints.filter(c => c.status === 'open').length} quejas abiertas, {reports.filter(r => r.status === 'pending').length} reportes pendientes
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

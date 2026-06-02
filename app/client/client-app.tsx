'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useTransport } from '@/lib/transport-context'
import { Car, MapPin, Clock, Calendar, CreditCard, Menu, X, User, History, Wallet, Bell, LogOut, ChevronRight, Phone, Star, Navigation } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { VehicleTypeBadge, StatusBadge, PaymentMethodBadge, RatingStars, RouteDisplay } from '@/components/transport-ui'
import { BookingForm } from './booking-form'
import { TripTracker } from './trip-tracker'
import { TripHistory } from './trip-history'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export function ClientApp() {
  const { client, trips, routes, getDriverById, getVehicleById, getRouteById } = useTransport()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('book')

  const activeTrips = trips.filter(t => 
    t.clientId === client.id && 
    (t.status === 'in_progress' || t.status === 'confirmed' || t.status === 'pending')
  )

  const currentTrip = trips.find(t => 
    t.clientId === client.id && t.status === 'in_progress'
  )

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
            <span className="font-bold">TransitGo</span>
          </div>
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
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
                <p className="text-xs text-sidebar-foreground/60">Cliente</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 text-sidebar-foreground">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* User Profile */}
          <div className="p-4 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-sidebar-accent flex items-center justify-center">
                <User className="h-6 w-6 text-sidebar-accent-foreground" />
              </div>
              <div>
                <p className="font-medium text-sidebar-foreground">{client.name}</p>
                <p className="text-sm text-sidebar-foreground/60">{client.email}</p>
              </div>
            </div>
            <div className="mt-4 p-3 rounded-xl bg-sidebar-accent">
              <div className="flex items-center justify-between">
                <span className="text-sm text-sidebar-accent-foreground/70">Saldo en cartera</span>
                <Wallet className="h-4 w-4 text-sidebar-accent-foreground/70" />
              </div>
              <p className="text-2xl font-bold text-sidebar-accent-foreground mt-1">
                ${client.walletBalance.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {[
              { id: 'book', label: 'Reservar Viaje', icon: MapPin },
              { id: 'active', label: 'Viajes Activos', icon: Navigation, badge: activeTrips.length },
              { id: 'history', label: 'Historial', icon: History },
              { id: 'payment', label: 'Metodos de Pago', icon: CreditCard },
            ].map(item => (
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
                {item.badge ? (
                  <span className="px-2 py-0.5 text-xs font-medium bg-destructive text-destructive-foreground rounded-full">
                    {item.badge}
                  </span>
                ) : (
                  <ChevronRight className="h-4 w-4 opacity-50" />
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
        <div className="max-w-6xl mx-auto p-4 lg:p-8">
          {/* Desktop Header */}
          <div className="hidden lg:flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold">Hola, {client.name.split(' ')[0]}</h1>
              <p className="text-muted-foreground">A donde vamos hoy?</p>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon">
                <Bell className="h-5 w-5" />
              </Button>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
            </div>
          </div>

          {/* Active Trip Alert */}
          {currentTrip && (
            <Card className="mb-6 border-primary/50 bg-primary/5">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center">
                      <Navigation className="h-6 w-6 text-primary-foreground animate-pulse" />
                    </div>
                    <div>
                      <p className="font-semibold">Viaje en progreso</p>
                      <p className="text-sm text-muted-foreground">
                        {getRouteById(currentTrip.routeId)?.name}
                      </p>
                    </div>
                  </div>
                  <Button onClick={() => setActiveTab('active')}>
                    Ver seguimiento
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Content based on tab */}
          {activeTab === 'book' && <BookingForm />}
          {activeTab === 'active' && <TripTracker />}
          {activeTab === 'history' && <TripHistory />}
          {activeTab === 'payment' && <PaymentMethods />}
        </div>
      </main>
    </div>
  )
}

function PaymentMethods() {
  const { client } = useTransport()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-2">Metodos de Pago</h2>
        <p className="text-muted-foreground">Administra tus tarjetas y metodos de pago</p>
      </div>

      {/* Wallet */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Cartera Digital
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold">${client.walletBalance.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">Saldo disponible</p>
            </div>
            <Button>Recargar</Button>
          </div>
        </CardContent>
      </Card>

      {/* Saved Cards */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Tarjetas Guardadas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {client.savedCards.map(card => (
            <div key={card.id} className="flex items-center justify-between p-4 rounded-xl border bg-muted/30">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground font-bold">
                  {card.brand.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium">{card.brand} **** {card.last4}</p>
                  <p className="text-sm text-muted-foreground">Expira {card.expiryMonth}/{card.expiryYear}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm">Eliminar</Button>
            </div>
          ))}
          <Button variant="outline" className="w-full">
            <CreditCard className="h-4 w-4 mr-2" />
            Agregar nueva tarjeta
          </Button>
        </CardContent>
      </Card>

      {/* Other Methods */}
      <Card>
        <CardHeader>
          <CardTitle>Otros Metodos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { method: 'cash' as const, label: 'Efectivo', desc: 'Paga al conductor al finalizar' },
            { method: 'transfer' as const, label: 'Transferencia', desc: 'SPEI o transferencia bancaria' },
          ].map(item => (
            <div key={item.method} className="flex items-center justify-between p-4 rounded-xl border">
              <div className="flex items-center gap-4">
                <PaymentMethodBadge method={item.method} />
                <div>
                  <p className="font-medium">{item.label}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </div>
              <span className="text-sm text-green-600 font-medium">Disponible</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

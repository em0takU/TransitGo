import Link from 'next/link'
import { Car, Shield, MapPin, Clock, CreditCard, Users, ArrowRight, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center">
                <Car className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold tracking-tight">TransitGo</span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Caracteristicas</a>
              <a href="#vehicles" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Vehiculos</a>
              <a href="#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Como Funciona</a>
            </nav>
            <div className="flex items-center gap-3">
              <Link href="/admin">
                <Button variant="ghost" size="sm">Admin</Button>
              </Link>
              <Link href="/client">
                <Button size="sm">
                  Reservar Viaje
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <MapPin className="h-4 w-4" />
                Seguimiento en tiempo real
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-balance">
                Tu viaje, <span className="text-primary">simplificado</span> y seguro
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl text-pretty">
                Reserva autos, autobuses y camiones con seguimiento en vivo. 
                Conductores verificados, rutas optimizadas y multiples metodos de pago.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/client">
                  <Button size="lg" className="w-full sm:w-auto">
                    Comenzar Ahora
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/admin">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Panel de Administracion
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-6 pt-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-accent" />
                  <span className="text-sm font-medium">Sin cargos ocultos</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-accent" />
                  <span className="text-sm font-medium">Soporte 24/7</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-primary/20 via-accent/10 to-primary/5 p-8 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxjaXJjbGUgZmlsbD0iY3VycmVudENvbG9yIiBvcGFjaXR5PSIwLjA1IiBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L3N2Zz4=')] opacity-50" />
                <div className="relative z-10 h-full flex flex-col items-center justify-center gap-6">
                  <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
                    <div className="bg-card rounded-2xl p-4 shadow-lg border">
                      <Car className="h-8 w-8 text-primary mb-2" />
                      <p className="font-semibold">Autos</p>
                      <p className="text-xs text-muted-foreground">4 pasajeros</p>
                    </div>
                    <div className="bg-card rounded-2xl p-4 shadow-lg border">
                      <Users className="h-8 w-8 text-accent mb-2" />
                      <p className="font-semibold">Autobuses</p>
                      <p className="text-xs text-muted-foreground">15+ pasajeros</p>
                    </div>
                  </div>
                  <div className="bg-card rounded-2xl p-6 shadow-xl border w-full max-w-xs">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <MapPin className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Tu viaje</p>
                        <p className="font-semibold">En camino...</p>
                      </div>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full w-2/3 bg-primary rounded-full animate-pulse" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Todo lo que necesitas</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Una plataforma completa para gestionar tus viajes de forma eficiente y segura
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: MapPin, title: 'Seguimiento en Vivo', description: 'Visualiza tu viaje en tiempo real con actualizaciones cada segundo', color: 'text-primary bg-primary/10' },
              { icon: Shield, title: 'Conductores Verificados', description: 'Todos nuestros conductores pasan por un proceso de verificacion riguroso', color: 'text-accent bg-accent/10' },
              { icon: Clock, title: 'Disponibilidad 24/7', description: 'Reserva en cualquier momento, siempre hay un vehiculo disponible', color: 'text-chart-3 bg-chart-3/10' },
              { icon: CreditCard, title: 'Multiples Pagos', description: 'Paga con tarjeta, efectivo, transferencia o cartera digital', color: 'text-chart-4 bg-chart-4/10' },
              { icon: Users, title: 'Diversos Vehiculos', description: 'Desde autos compactos hasta autobuses para grupos grandes', color: 'text-chart-5 bg-chart-5/10' },
              { icon: Car, title: 'Rutas Optimizadas', description: 'Algoritmos inteligentes para encontrar la ruta mas rapida', color: 'text-primary bg-primary/10' },
            ].map((feature, i) => (
              <div key={i} className="group bg-card rounded-2xl p-6 border shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className={`inline-flex items-center justify-center h-12 w-12 rounded-xl ${feature.color} mb-4`}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Como Funciona</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              En tres simples pasos estaras listo para tu proximo viaje
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Elige tu Ruta', description: 'Selecciona origen, destino y el tipo de vehiculo que necesitas' },
              { step: '02', title: 'Confirma y Paga', description: 'Revisa los detalles y elige tu metodo de pago preferido' },
              { step: '03', title: 'Disfruta el Viaje', description: 'Sigue tu viaje en tiempo real hasta llegar a tu destino' },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary text-primary-foreground text-2xl font-bold mb-6">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">Listo para comenzar tu viaje?</h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            Unete a miles de usuarios que confian en TransitGo para sus viajes diarios
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/client">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Reservar un Viaje
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/admin">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent border-primary-foreground/30 hover:bg-primary-foreground/10">
                Acceder como Admin
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Car className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-bold">TransitGo</span>
            </div>
            <p className="text-sm text-muted-foreground">
              2025 TransitGo. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

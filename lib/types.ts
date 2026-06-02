export type VehicleType = 'car' | 'bus' | 'truck'

export interface Driver {
  id: string
  name: string
  phone: string
  email: string
  photo: string
  rating: number
  vehicleId: string
  status: 'available' | 'busy' | 'offline'
  createdAt: Date
}

export interface Vehicle {
  id: string
  type: VehicleType
  plate: string
  model: string
  brand: string
  color: string
  capacity: number
  status: 'active' | 'maintenance' | 'inactive'
}

export interface Route {
  id: string
  name: string
  origin: {
    name: string
    lat: number
    lng: number
  }
  destination: {
    name: string
    lat: number
    lng: number
  }
  waypoints: { lat: number; lng: number }[]
  distance: number
  estimatedTime: number
  price: number
  vehicleTypes: VehicleType[]
}

export interface Trip {
  id: string
  clientId: string
  clientName: string
  clientPhone: string
  driverId: string
  vehicleId: string
  routeId: string
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
  paymentMethod: PaymentMethod
  paymentStatus: 'pending' | 'paid' | 'refunded'
  price: number
  scheduledAt: Date
  startedAt?: Date
  completedAt?: Date
  currentPosition?: { lat: number; lng: number }
  createdAt: Date
}

export interface Complaint {
  id: string
  tripId: string
  clientId: string
  clientName: string
  type: 'driver' | 'vehicle' | 'service' | 'payment' | 'other'
  description: string
  status: 'open' | 'in_progress' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high'
  response?: string
  createdAt: Date
  resolvedAt?: Date
}

export interface Report {
  id: string
  type: 'incident' | 'accident' | 'technical' | 'other'
  tripId?: string
  driverId?: string
  description: string
  status: 'pending' | 'reviewed' | 'resolved'
  createdAt: Date
}

export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'wallet'

export interface Client {
  id: string
  name: string
  email: string
  phone: string
  walletBalance: number
  savedCards: SavedCard[]
  createdAt: Date
}

export interface SavedCard {
  id: string
  last4: string
  brand: string
  expiryMonth: number
  expiryYear: number
}

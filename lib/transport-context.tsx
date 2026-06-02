'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { Driver, Vehicle, Route, Trip, Complaint, Report, Client, PaymentMethod, VehicleType } from './types'
import { mockDrivers, mockVehicles, mockRoutes, mockTrips, mockComplaints, mockReports, mockClient } from './mock-data'

interface TransportContextType {
  drivers: Driver[]
  vehicles: Vehicle[]
  routes: Route[]
  trips: Trip[]
  complaints: Complaint[]
  reports: Report[]
  client: Client
  
  addDriver: (driver: Omit<Driver, 'id' | 'createdAt'>) => void
  updateDriver: (id: string, data: Partial<Driver>) => void
  deleteDriver: (id: string) => void
  
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void
  updateVehicle: (id: string, data: Partial<Vehicle>) => void
  deleteVehicle: (id: string) => void
  
  addRoute: (route: Omit<Route, 'id'>) => void
  updateRoute: (id: string, data: Partial<Route>) => void
  deleteRoute: (id: string) => void
  
  bookTrip: (data: {
    routeId: string
    vehicleType: VehicleType
    paymentMethod: PaymentMethod
    scheduledAt: Date
  }) => Trip
  updateTrip: (id: string, data: Partial<Trip>) => void
  cancelTrip: (id: string) => void
  startTrip: (id: string) => void
  completeTrip: (id: string) => void
  
  updateComplaint: (id: string, data: Partial<Complaint>) => void
  updateReport: (id: string, data: Partial<Report>) => void
  
  addComplaint: (data: Omit<Complaint, 'id' | 'createdAt'>) => void
  
  getDriverById: (id: string) => Driver | undefined
  getVehicleById: (id: string) => Vehicle | undefined
  getRouteById: (id: string) => Route | undefined
  getTripById: (id: string) => Trip | undefined
  
  getAvailableDriversForVehicleType: (type: VehicleType) => Driver[]
}

const TransportContext = createContext<TransportContextType | null>(null)

export function TransportProvider({ children }: { children: ReactNode }) {
  const [drivers, setDrivers] = useState<Driver[]>(mockDrivers)
  const [vehicles, setVehicles] = useState<Vehicle[]>(mockVehicles)
  const [routes, setRoutes] = useState<Route[]>(mockRoutes)
  const [trips, setTrips] = useState<Trip[]>(mockTrips)
  const [complaints, setComplaints] = useState<Complaint[]>(mockComplaints)
  const [reports, setReports] = useState<Report[]>(mockReports)
  const [client] = useState<Client>(mockClient)

  const generateId = () => Math.random().toString(36).substr(2, 9)

  const addDriver = useCallback((driver: Omit<Driver, 'id' | 'createdAt'>) => {
    setDrivers(prev => [...prev, { ...driver, id: generateId(), createdAt: new Date() }])
  }, [])

  const updateDriver = useCallback((id: string, data: Partial<Driver>) => {
    setDrivers(prev => prev.map(d => d.id === id ? { ...d, ...data } : d))
  }, [])

  const deleteDriver = useCallback((id: string) => {
    setDrivers(prev => prev.filter(d => d.id !== id))
  }, [])

  const addVehicle = useCallback((vehicle: Omit<Vehicle, 'id'>) => {
    setVehicles(prev => [...prev, { ...vehicle, id: generateId() }])
  }, [])

  const updateVehicle = useCallback((id: string, data: Partial<Vehicle>) => {
    setVehicles(prev => prev.map(v => v.id === id ? { ...v, ...data } : v))
  }, [])

  const deleteVehicle = useCallback((id: string) => {
    setVehicles(prev => prev.filter(v => v.id !== id))
  }, [])

  const addRoute = useCallback((route: Omit<Route, 'id'>) => {
    setRoutes(prev => [...prev, { ...route, id: generateId() }])
  }, [])

  const updateRoute = useCallback((id: string, data: Partial<Route>) => {
    setRoutes(prev => prev.map(r => r.id === id ? { ...r, ...data } : r))
  }, [])

  const deleteRoute = useCallback((id: string) => {
    setRoutes(prev => prev.filter(r => r.id !== id))
  }, [])

  const bookTrip = useCallback((data: {
    routeId: string
    vehicleType: VehicleType
    paymentMethod: PaymentMethod
    scheduledAt: Date
  }) => {
    const route = routes.find(r => r.id === data.routeId)
    const availableDrivers = drivers.filter(d => {
      const vehicle = vehicles.find(v => v.id === d.vehicleId)
      return vehicle?.type === data.vehicleType && d.status === 'available'
    })
    
    const driver = availableDrivers[0]
    const vehicle = vehicles.find(v => v.id === driver?.vehicleId)
    
    const newTrip: Trip = {
      id: generateId(),
      clientId: client.id,
      clientName: client.name,
      clientPhone: client.phone,
      driverId: driver?.id || '',
      vehicleId: vehicle?.id || '',
      routeId: data.routeId,
      status: 'pending',
      paymentMethod: data.paymentMethod,
      paymentStatus: data.paymentMethod === 'wallet' || data.paymentMethod === 'card' ? 'paid' : 'pending',
      price: route?.price || 0,
      scheduledAt: data.scheduledAt,
      createdAt: new Date(),
    }
    
    setTrips(prev => [...prev, newTrip])
    
    if (driver) {
      setDrivers(prev => prev.map(d => d.id === driver.id ? { ...d, status: 'busy' as const } : d))
    }
    
    return newTrip
  }, [routes, drivers, vehicles, client])

  const updateTrip = useCallback((id: string, data: Partial<Trip>) => {
    setTrips(prev => prev.map(t => t.id === id ? { ...t, ...data } : t))
  }, [])

  const cancelTrip = useCallback((id: string) => {
    const trip = trips.find(t => t.id === id)
    if (trip) {
      setTrips(prev => prev.map(t => t.id === id ? { ...t, status: 'cancelled' } : t))
      setDrivers(prev => prev.map(d => d.id === trip.driverId ? { ...d, status: 'available' as const } : d))
    }
  }, [trips])

  const startTrip = useCallback((id: string) => {
    const trip = trips.find(t => t.id === id)
    const route = routes.find(r => r.id === trip?.routeId)
    
    setTrips(prev => prev.map(t => t.id === id ? {
      ...t,
      status: 'in_progress',
      startedAt: new Date(),
      currentPosition: route ? { lat: route.origin.lat, lng: route.origin.lng } : undefined,
    } : t))
  }, [trips, routes])

  const completeTrip = useCallback((id: string) => {
    const trip = trips.find(t => t.id === id)
    if (trip) {
      setTrips(prev => prev.map(t => t.id === id ? {
        ...t,
        status: 'completed',
        completedAt: new Date(),
        paymentStatus: 'paid',
      } : t))
      setDrivers(prev => prev.map(d => d.id === trip.driverId ? { ...d, status: 'available' as const } : d))
    }
  }, [trips])

  const updateComplaint = useCallback((id: string, data: Partial<Complaint>) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, ...data } : c))
  }, [])

  const updateReport = useCallback((id: string, data: Partial<Report>) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, ...data } : r))
  }, [])

  const addComplaint = useCallback((data: Omit<Complaint, 'id' | 'createdAt'>) => {
    setComplaints(prev => [...prev, { ...data, id: generateId(), createdAt: new Date() }])
  }, [])

  const getDriverById = useCallback((id: string) => drivers.find(d => d.id === id), [drivers])
  const getVehicleById = useCallback((id: string) => vehicles.find(v => v.id === id), [vehicles])
  const getRouteById = useCallback((id: string) => routes.find(r => r.id === id), [routes])
  const getTripById = useCallback((id: string) => trips.find(t => t.id === id), [trips])

  const getAvailableDriversForVehicleType = useCallback((type: VehicleType) => {
    return drivers.filter(d => {
      const vehicle = vehicles.find(v => v.id === d.vehicleId)
      return vehicle?.type === type && d.status === 'available'
    })
  }, [drivers, vehicles])

  return (
    <TransportContext.Provider value={{
      drivers,
      vehicles,
      routes,
      trips,
      complaints,
      reports,
      client,
      addDriver,
      updateDriver,
      deleteDriver,
      addVehicle,
      updateVehicle,
      deleteVehicle,
      addRoute,
      updateRoute,
      deleteRoute,
      bookTrip,
      updateTrip,
      cancelTrip,
      startTrip,
      completeTrip,
      updateComplaint,
      updateReport,
      addComplaint,
      getDriverById,
      getVehicleById,
      getRouteById,
      getTripById,
      getAvailableDriversForVehicleType,
    }}>
      {children}
    </TransportContext.Provider>
  )
}

export function useTransport() {
  const context = useContext(TransportContext)
  if (!context) {
    throw new Error('useTransport must be used within a TransportProvider')
  }
  return context
}

'use client'

import { useEffect, useState, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface MapProps {
  origin?: { lat: number; lng: number; name?: string }
  destination?: { lat: number; lng: number; name?: string }
  waypoints?: { lat: number; lng: number }[]
  currentPosition?: { lat: number; lng: number }
  showRoute?: boolean
  height?: string
  animate?: boolean
}

export function TransportMap({
  origin,
  destination,
  waypoints = [],
  currentPosition,
  showRoute = true,
  height = '400px',
  animate = false,
}: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])
  const polylineRef = useRef<L.Polyline | null>(null)
  const vehicleMarkerRef = useRef<L.Marker | null>(null)
  const [animationProgress, setAnimationProgress] = useState(0)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const defaultCenter: [number, number] = origin 
      ? [origin.lat, origin.lng] 
      : [19.4326, -99.1332]

    mapInstanceRef.current = L.map(mapRef.current).setView(defaultCenter, 13)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapInstanceRef.current)

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [origin])

  useEffect(() => {
    if (!mapInstanceRef.current) return

    markersRef.current.forEach(marker => marker.remove())
    markersRef.current = []

    if (polylineRef.current) {
      polylineRef.current.remove()
      polylineRef.current = null
    }

    if (vehicleMarkerRef.current) {
      vehicleMarkerRef.current.remove()
      vehicleMarkerRef.current = null
    }

    const originIcon = L.divIcon({
      html: `<div style="background: #10B981; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
          <circle cx="12" cy="12" r="3"/>
        </svg>
      </div>`,
      className: 'custom-marker',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    })

    const destinationIcon = L.divIcon({
      html: `<div style="background: #EF4444; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
        </svg>
      </div>`,
      className: 'custom-marker',
      iconSize: [24, 24],
      iconAnchor: [12, 24],
    })

    const vehicleIcon = L.divIcon({
      html: `<div style="background: #3B82F6; width: 32px; height: 32px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 12px rgba(59,130,246,0.5); display: flex; align-items: center; justify-content: center; animation: pulse 2s infinite;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
          <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
        </svg>
      </div>`,
      className: 'vehicle-marker',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    })

    if (origin) {
      const marker = L.marker([origin.lat, origin.lng], { icon: originIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`<strong>Origen:</strong> ${origin.name || 'Punto de partida'}`)
      markersRef.current.push(marker)
    }

    if (destination) {
      const marker = L.marker([destination.lat, destination.lng], { icon: destinationIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`<strong>Destino:</strong> ${destination.name || 'Punto de llegada'}`)
      markersRef.current.push(marker)
    }

    if (showRoute && origin && destination) {
      const routePoints: [number, number][] = [
        [origin.lat, origin.lng],
        ...waypoints.map(wp => [wp.lat, wp.lng] as [number, number]),
        [destination.lat, destination.lng],
      ]

      polylineRef.current = L.polyline(routePoints, {
        color: '#3B82F6',
        weight: 4,
        opacity: 0.8,
        dashArray: '10, 10',
      }).addTo(mapInstanceRef.current)

      mapInstanceRef.current.fitBounds(polylineRef.current.getBounds(), { padding: [50, 50] })
    }

    if (currentPosition || (animate && origin)) {
      const pos = currentPosition || origin
      if (pos) {
        vehicleMarkerRef.current = L.marker([pos.lat, pos.lng], { icon: vehicleIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup('Vehículo en camino')
      }
    }
  }, [origin, destination, waypoints, showRoute, currentPosition, animate])

  useEffect(() => {
    if (!animate || !origin || !destination || !mapInstanceRef.current) return

    const allPoints = [
      origin,
      ...waypoints,
      destination,
    ]

    const interval = setInterval(() => {
      setAnimationProgress(prev => {
        const next = prev + 0.02
        if (next >= 1) {
          clearInterval(interval)
          return 1
        }

        const totalSegments = allPoints.length - 1
        const currentSegment = Math.floor(next * totalSegments)
        const segmentProgress = (next * totalSegments) - currentSegment

        if (currentSegment < totalSegments) {
          const start = allPoints[currentSegment]
          const end = allPoints[currentSegment + 1]
          
          const lat = start.lat + (end.lat - start.lat) * segmentProgress
          const lng = start.lng + (end.lng - start.lng) * segmentProgress

          if (vehicleMarkerRef.current) {
            vehicleMarkerRef.current.setLatLng([lat, lng])
          }
        }

        return next
      })
    }, 100)

    return () => clearInterval(interval)
  }, [animate, origin, destination, waypoints])

  return (
    <div className="relative rounded-xl overflow-hidden border border-border shadow-lg">
      <div ref={mapRef} style={{ height, width: '100%' }} />
      <style jsx global>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        .vehicle-marker {
          z-index: 1000 !important;
        }
        .leaflet-popup-content-wrapper {
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .leaflet-popup-content {
          margin: 12px 16px;
          font-family: inherit;
        }
      `}</style>
    </div>
  )
}

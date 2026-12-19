'use client'

import { useEffect, useMemo, useState } from 'react'
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Crosshair, MapPin, Navigation, Radio, Truck } from 'lucide-react'
import type { Delivery, ShelterRequest } from '@/lib/warmroute-demo'

type Point = [number, number]

const areaPoints: Record<string, Point> = {
  indiranagar: [12.9784, 77.6408],
  koramangala: [12.9352, 77.6245],
  whitefield: [12.9698, 77.75],
  shivajinagar: [12.9857, 77.6057],
  'frazer town': [12.9986, 77.6132],
  'mg road': [12.9756, 77.6066],
  hebbal: [13.0358, 77.597],
  'jayanagar': [12.925, 77.5838],
}

function pointForLocation(location: string): Point {
  const area = Object.keys(areaPoints).find((key) => location.toLowerCase().includes(key))
  return area ? areaPoints[area] : [12.9716, 77.5946]
}

function makeIcon(kind: 'shelter' | 'pickup' | 'person', selected = false) {
  const className = `warmroute-pin warmroute-pin-${kind}${selected ? ' is-selected' : ''}`
  const content = kind === 'person' ? '<span>AR</span>' : kind === 'pickup' ? '<span>+</span>' : '<span>!</span>'
  return L.divIcon({ className: 'warmroute-leaflet-icon', html: `<div class="${className}">${content}</div>`, iconSize: kind === 'person' ? [38, 38] : [30, 38], iconAnchor: kind === 'person' ? [19, 19] : [15, 35], popupAnchor: [0, -32] })
}

function FitMap({ points }: { points: Point[] }) {
  const map = useMap()
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points, { padding: [48, 48], maxZoom: 14 })
    else if (points[0]) map.setView(points[0], 13)
  }, [map, points])
  return null
}

function LiveDeliveryMap({ deliveries, requests }: { deliveries: Delivery[]; requests: ShelterRequest[] }) {
  const trackable = deliveries.filter((delivery) => delivery.status === 'Picked Up' || delivery.status === 'Assigned')
  const [selectedId, setSelectedId] = useState(trackable.find((delivery) => delivery.status === 'Picked Up')?.id ?? trackable[0]?.id ?? '')
  const selected = trackable.find((delivery) => delivery.id === selectedId) ?? trackable[0]
  const [progress, setProgress] = useState(0.46)
  const [updatedAt, setUpdatedAt] = useState('Just now')

  useEffect(() => {
    if (!selected || selected.status !== 'Picked Up') return
    const timer = window.setInterval(() => {
      setProgress((value) => (value >= 0.94 ? 0.12 : value + 0.018))
      setUpdatedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    }, 1200)
    return () => window.clearInterval(timer)
  }, [selected?.id, selected?.status])

  const start = selected ? pointForLocation(selected.location) : [12.9784, 77.6408] as Point
  const requestLocation = selected ? requests.find((request) => request.id === selected.requestId)?.location ?? 'Shivajinagar, Bengaluru' : 'Shivajinagar, Bengaluru'
  const end = pointForLocation(requestLocation)
  const person: Point = [start[0] + (end[0] - start[0]) * progress, start[1] + (end[1] - start[1]) * progress]
  const route = [start, end]

  return <div className="map-experience tracking-experience">
    <div className="map-experience-heading"><div><p className="eyebrow">DELIVERY IN MOTION</p><h2>Live route tracking</h2><span className="map-subtitle">Watch a volunteer move between pickup and shelter</span></div><span className="map-live-tag"><i />SIMULATED LIVE</span></div>
    <div className="tracking-layout">
      <div className="map-frame tracking-map-frame">
        <MapContainer center={[12.9716, 77.5946]} zoom={12} scrollWheelZoom={false} className="warmroute-map" aria-label="Bengaluru delivery tracking map">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {selected ? <><FitMap points={route} /><Polyline positions={route} pathOptions={{ color: '#174b3a', weight: 5, opacity: 0.76, dashArray: '8 10' }} /><Marker position={start} icon={makeIcon('pickup')} title={`Pickup at ${selected.centre}`}><Popup><strong>Pickup · {selected.centre}</strong><br />{selected.location}</Popup></Marker><Marker position={end} icon={makeIcon('shelter')} title={`Shelter · ${selected.shelter}`}><Popup><strong>Drop-off · {selected.shelter}</strong><br />{requestLocation}</Popup></Marker>{selected.status === 'Picked Up' ? <Marker position={person} icon={makeIcon('person')} title="Volunteer Ananya Rao, moving on route"><Popup><strong>Ananya Rao</strong><br />{selected.quantity} {selected.item.toLowerCase()} · on the way</Popup></Marker> : <CircleMarker center={start} radius={8} pathOptions={{ color: '#174b3a', fillColor: '#ffffff', fillOpacity: 1, weight: 3 }} />}</> : <FitMap points={[[12.9716, 77.5946]]} />}
        </MapContainer>
        <div className="map-attribution-note"><Crosshair size={13} /> Bengaluru region · illustrative route</div>
      </div>
      <aside className="tracking-detail">
        {selected ? <>
          <div className="tracking-person"><span className="tracking-avatar">AR</span><div><strong>{selected.volunteer ?? 'Volunteer assigned'}</strong><span>{selected.status === 'Picked Up' ? 'On the way to shelter' : 'Preparing pickup'}</span></div><Radio size={16} className="tracking-radio" /></div>
          <div className="tracking-order"><span>DELIVERY {selected.id}</span><strong>{selected.quantity} {selected.item.toLowerCase()}</strong><small>{selected.shelter}</small></div>
          <div className="tracking-stops"><div className="tracking-stop"><i className="stop-pickup" /><span><small>PICKED UP FROM</small><strong>{selected.centre}</strong><em>{selected.location}</em></span></div><div className="tracking-stop"><i className="stop-drop" /><span><small>DELIVERING TO</small><strong>{selected.shelter}</strong><em>{requestLocation}</em></span></div></div>
          <div className="tracking-foot"><span><Navigation size={13} /> {selected.status === 'Picked Up' ? 'Volunteer location updating' : 'Awaiting pickup'}</span><small>Updated {updatedAt}</small></div>
          {trackable.length > 1 ? <label className="map-select-label">TRACK ANOTHER DELIVERY<select value={selected.id} onChange={(event) => { setSelectedId(event.target.value); setProgress(0.46) }}>{trackable.map((delivery) => <option key={delivery.id} value={delivery.id}>{delivery.id} · {delivery.shelter}</option>)}</select></label> : null}
        </> : <div className="tracking-empty"><Truck size={24} /><strong>No deliveries on the road</strong><span>When a volunteer picks up a delivery, their route will appear here.</span></div>}
      </aside>
    </div>
    <p className="map-demo-disclaimer">Demo simulation only — this moving marker is illustrative, not a real volunteer location.</p>
  </div>
}

function ShelterRequestsMap({ requests, selectedId, onSelect }: { requests: ShelterRequest[]; selectedId: string; onSelect: (id: string) => void }) {
  const openRequests = requests.filter((request) => request.fulfilled < request.quantity)
  const points = useMemo(() => openRequests.map((request) => pointForLocation(request.location)), [openRequests])
  const selected = openRequests.find((request) => request.id === selectedId) ?? openRequests[0]

  return <div className="map-experience shelter-map-experience">
    <div className="map-experience-heading"><div><p className="eyebrow">NEEDS ACROSS BENGALURU</p><h2>Shelter request map</h2><span className="map-subtitle">Select a marker or request to see what is needed nearby</span></div><span className="map-count"><MapPin size={14} />{openRequests.length} open shelters</span></div>
    <div className="shelter-map-layout">
      <div className="map-frame shelter-map-frame">
        <MapContainer center={[12.9716, 77.5946]} zoom={12} scrollWheelZoom={false} className="warmroute-map" aria-label="Interactive map of open shelter requests in Bengaluru">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {points.length ? <FitMap points={points} /> : null}
          {openRequests.map((request) => <Marker key={request.id} position={pointForLocation(request.location)} icon={makeIcon('shelter', request.id === selected?.id)} eventHandlers={{ click: () => onSelect(request.id) }} title={`${request.shelter}, ${request.urgency} urgency`}><Popup><strong>{request.shelter}</strong><br />{request.quantity - request.fulfilled} {request.item.toLowerCase()} needed<br />{request.location} · {request.urgency}</Popup></Marker>)}
        </MapContainer>
        <div className="map-attribution-note"><Crosshair size={13} /> Bengaluru region · shelter locations</div>
      </div>
      <aside className="shelter-map-list" aria-label="Open shelter requests">
        {openRequests.map((request) => <button type="button" key={request.id} className={`shelter-map-item ${request.id === selected?.id ? 'selected' : ''}`} onClick={() => onSelect(request.id)} aria-pressed={request.id === selected?.id}><span className={`shelter-map-marker urgency-${request.urgency.toLowerCase()}`}><MapPin size={15} /></span><span className="shelter-map-copy"><strong>{request.shelter}</strong><small>{request.location.split(',')[0]} · {request.quantity - request.fulfilled} {request.item.toLowerCase()}</small></span><span className={`urgency ${request.urgency.toLowerCase()}`}>{request.urgency}</span></button>)}
        {!openRequests.length ? <div className="tracking-empty"><MapPin size={22} /><strong>No open requests</strong><span>New shelter requests will appear on the map.</span></div> : null}
        {selected ? <div className="map-selected-request"><span>SELECTED REQUEST</span><strong>{selected.quantity - selected.fulfilled} {selected.item.toLowerCase()} needed</strong><small>{selected.shelter} · {selected.location}</small></div> : null}
      </aside>
    </div>
    <p className="map-demo-disclaimer">Shelter pins use approximate neighborhood locations for this demo.</p>
  </div>
}

export function WarmRouteMap(props: { mode: 'tracking'; deliveries: Delivery[]; requests: ShelterRequest[] } | { mode: 'requests'; requests: ShelterRequest[]; selectedId: string; onSelect: (id: string) => void }) {
  return props.mode === 'tracking' ? <LiveDeliveryMap deliveries={props.deliveries} requests={props.requests} /> : <ShelterRequestsMap requests={props.requests} selectedId={props.selectedId} onSelect={props.onSelect} />
}

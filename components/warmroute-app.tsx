'use client'

import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import {
  Activity as ActivityIcon,
  ArrowDownLeft,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Boxes,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Clock3,
  Download,
  HandHeart,
  LayoutDashboard,
  MapPin,
  Menu,
  PackageCheck,
  Plus,
  Route,
  Search,
  ShieldCheck,
  Snowflake,
  Truck,
  X,
} from 'lucide-react'
import {
  initialActivity,
  initialDeliveries,
  initialDonations,
  initialRequests,
  itemTypes,
  navSections,
  type Activity,
  type Delivery,
  type DeliveryStatus,
  type Donation,
  type ItemType,
  type SectionId,
  type ShelterRequest,
  type Urgency,
} from '@/lib/warmroute-demo'

const sectionIcons: Record<string, typeof LayoutDashboard> = {
  layout: LayoutDashboard,
  boxes: Boxes,
  clipboard: ClipboardList,
  route: Route,
  hands: HandHeart,
  truck: Truck,
  activity: ActivityIcon,
}

const WarmRouteMap = dynamic(() => import('@/components/warmroute-map').then((module) => module.WarmRouteMap), { ssr: false })

const urgencyRank: Record<Urgency, number> = { Critical: 0, High: 1, Normal: 2 }

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-IN').format(value)
}

function makeId(prefix: string, count: number) {
  return `${prefix}-${String(count).padStart(4, '0')}`
}

function urgencyClass(urgency: Urgency) {
  return urgency === 'Critical' ? 'urgency critical' : urgency === 'High' ? 'urgency high' : 'urgency normal'
}

function statusClass(status: DeliveryStatus) {
  return `status status-${status.toLowerCase().replaceAll(' ', '-')}`
}

function addActivity(title: string, detail: string): Activity {
  return { id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title, detail, time: 'Just now' }
}

function PageTitle({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="page-title-row">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-description">{description}</p>
      </div>
      {action ? <div className="title-action">{action}</div> : null}
    </div>
  )
}

function MetricCard({ label, value, detail, icon: Icon, trend }: { label: string; value: string; detail: string; icon: typeof Boxes; trend?: string }) {
  return (
    <article className="metric-card">
      <div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={17} aria-hidden="true" /></span></div>
      <div className="metric-value-row"><strong>{value}</strong>{trend ? <span className="metric-trend"><ArrowUpRight size={13} />{trend}</span> : null}</div>
      <p>{detail}</p>
    </article>
  )
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="empty-state"><PackageCheck size={24} aria-hidden="true" /><strong>{title}</strong><span>{detail}</span></div>
}

function FormField({ label, children }: { label: string; children: ReactNode }) {
  return <label className="form-field"><span>{label}</span>{children}</label>
}

export function WarmRouteApp() {
  const [section, setSection] = useState<SectionId>('overview')
  const [role, setRole] = useState('Donation Centre')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [donations, setDonations] = useState(initialDonations)
  const [requests, setRequests] = useState(initialRequests)
  const [deliveries, setDeliveries] = useState(initialDeliveries)
  const [activities, setActivities] = useState(initialActivity)
  const [inventoryFormOpen, setInventoryFormOpen] = useState(false)
  const [requestFormOpen, setRequestFormOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [search, setSearch] = useState('')
  const [activityFilter, setActivityFilter] = useState('All activity')
  const [selectedRequestId, setSelectedRequestId] = useState(initialRequests[0]?.id ?? '')

  const totalStock = donations.reduce((sum, donation) => sum + donation.onHand, 0)
  const availableStock = donations.reduce((sum, donation) => sum + donation.onHand - donation.reserved, 0)
  const openRequests = requests.filter((request) => request.fulfilled < request.quantity)
  const allocatableRequests = requests.filter((request) => request.quantity - request.fulfilled - request.allocated > 0)
  const urgentRequests = openRequests.filter((request) => request.urgency === 'Critical').length
  const activeDeliveries = deliveries.filter((delivery) => delivery.status !== 'Delivered').length
  const completedDeliveries = deliveries.filter((delivery) => delivery.status === 'Delivered').length
  const pendingDeliveries = deliveries.filter((delivery) => delivery.status === 'Pending')

  const filteredDonations = useMemo(() => donations.filter((donation) => `${donation.centre} ${donation.location} ${donation.item}`.toLowerCase().includes(search.toLowerCase())), [donations, search])
  const filteredRequests = useMemo(() => requests.filter((request) => `${request.shelter} ${request.location} ${request.item}`.toLowerCase().includes(search.toLowerCase())), [requests, search])
  const visibleActivities = useMemo(() => {
    if (activityFilter === 'All activity') return activities
    const term = activityFilter === 'Requests' ? 'request' : activityFilter === 'Allocations' ? 'allocation' : 'delivery'
    return activities.filter((activity) => activity.title.toLowerCase().includes(term) || (activityFilter === 'Deliveries' && activity.title.toLowerCase().includes('volunteer')))
  }, [activities, activityFilter])

  function notify(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(''), 3200)
  }

  function submitDonation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const quantity = Number(form.get('quantity'))
    const centre = String(form.get('centre')).trim()
    const location = String(form.get('location')).trim()
    const item = String(form.get('item')) as ItemType
    if (!centre || !location || !Number.isInteger(quantity) || quantity < 1) return
    const donation: Donation = { id: makeId('DON', donations.length + 1050), centre, location, item, onHand: quantity, reserved: 0, updated: 'Just now' }
    setDonations((current) => [donation, ...current])
    setActivities((current) => [addActivity('Donation added', `${quantity} ${item.toLowerCase()} · ${centre}`), ...current])
    setInventoryFormOpen(false)
    event.currentTarget.reset()
    notify('Donation added to demo inventory')
  }

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const shelter = String(form.get('shelter')).trim()
    const location = String(form.get('location')).trim()
    const quantity = Number(form.get('quantity'))
    const item = String(form.get('item')) as ItemType
    const urgency = String(form.get('urgency')) as Urgency
    if (!shelter || !location || !Number.isInteger(quantity) || quantity < 1) return
    const request: ShelterRequest = { id: makeId('REQ', requests.length + 2100), shelter, location, quantity, item, urgency, fulfilled: 0, allocated: 0, created: 'Just now' }
    setRequests((current) => [request, ...current])
    setActivities((current) => [addActivity('Request received', `${shelter} · ${quantity} ${item.toLowerCase()} · ${urgency}`), ...current])
    setRequestFormOpen(false)
    event.currentTarget.reset()
    notify('Shelter request added')
  }

  function runAllocation() {
    const nextRequests = [...requests].sort((a, b) => urgencyRank[a.urgency] - urgencyRank[b.urgency])
    const stock = donations.map((donation) => ({ ...donation }))
    const newDeliveries: Delivery[] = []
    const additions: Activity[] = []

    for (const request of nextRequests) {
      let remaining = request.quantity - request.fulfilled - request.allocated
      if (remaining <= 0) continue
      const candidates = stock.filter((donation) => donation.item === request.item && donation.onHand - donation.reserved > 0)
      for (const donation of candidates) {
        if (remaining <= 0) break
        const quantity = Math.min(remaining, donation.onHand - donation.reserved)
        donation.reserved += quantity
        remaining -= quantity
        const delivery: Delivery = {
          id: makeId('DLV', deliveries.length + newDeliveries.length + 312),
          requestId: request.id,
          shelter: request.shelter,
          centre: donation.centre,
          location: donation.location,
          item: request.item,
          quantity,
          status: 'Pending',
          volunteer: null,
          sourceDonationId: donation.id,
        }
        newDeliveries.push(delivery)
        additions.push(addActivity('Allocation recommended', `${quantity} ${request.item.toLowerCase()} · ${donation.centre} → ${request.shelter}`))
      }
    }

    if (!newDeliveries.length) {
      notify('No unallocated requests can be matched with available stock')
      return
    }

    const allocatedByRequest = new Map<string, number>()
    newDeliveries.forEach((delivery) => allocatedByRequest.set(delivery.requestId, (allocatedByRequest.get(delivery.requestId) ?? 0) + delivery.quantity))
    setDonations(stock)
    setRequests((current) => current.map((request) => ({ ...request, allocated: request.allocated + (allocatedByRequest.get(request.id) ?? 0) })))
    setDeliveries((current) => [...newDeliveries, ...current])
    setActivities((current) => [...additions, ...current])
    const count = newDeliveries.length
    notify(`Created ${count} delivery ${count === 1 ? 'task' : 'tasks'} from available stock`)
  }

  function claimDelivery(deliveryId: string) {
    const target = deliveries.find((delivery) => delivery.id === deliveryId)
    if (!target || target.status !== 'Pending') return
    setDeliveries((current) => current.map((delivery) => delivery.id === deliveryId ? { ...delivery, status: 'Assigned', volunteer: 'You' } : delivery))
    setActivities((current) => [addActivity('Volunteer assigned', `You · ${target.quantity} ${target.item.toLowerCase()} · ${deliveryId}`), ...current])
    notify('Delivery claimed in this demo session')
  }

  function advanceDelivery(deliveryId: string) {
    const current = deliveries.find((delivery) => delivery.id === deliveryId)
    if (!current || current.status === 'Pending' || current.status === 'Delivered') return
    const nextStatus: DeliveryStatus = current.status === 'Assigned' ? 'Picked Up' : 'Delivered'
    setDeliveries((items) => items.map((delivery) => delivery.id === deliveryId ? { ...delivery, status: nextStatus } : delivery))
    if (nextStatus === 'Delivered') {
      setDonations((items) => items.map((donation) => donation.id === current.sourceDonationId ? { ...donation, onHand: Math.max(0, donation.onHand - current.quantity), reserved: Math.max(0, donation.reserved - current.quantity) } : donation))
      setRequests((items) => items.map((request) => request.id === current.requestId ? { ...request, fulfilled: request.fulfilled + current.quantity, allocated: Math.max(0, request.allocated - current.quantity) } : request))
    }
    setActivities((items) => [addActivity(nextStatus === 'Delivered' ? 'Delivery completed' : 'Delivery picked up', `${current.quantity} ${current.item.toLowerCase()} · ${current.shelter} · ${deliveryId}`), ...items])
    notify(nextStatus === 'Delivered' ? 'Delivery marked delivered; demo counts updated' : 'Delivery marked picked up')
  }

  function openSection(nextSection: SectionId) {
    setSection(nextSection)
    setMobileNavOpen(false)
    setSearch('')
  }

  const activeTitle = navSections.find((item) => item.id === section)?.label ?? 'Overview'

  return (
    <div className="warmroute-shell">
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Snowflake size={20} strokeWidth={2.1} aria-hidden="true" /></div>
          <div><span className="brand-name">warmroute</span><span className="brand-tagline">WINTER RELIEF NETWORK</span></div>
          <button className="icon-button close-nav" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}><X size={18} /></button>
        </div>
        <div className="workspace-switcher"><span className="workspace-avatar">W</span><span className="workspace-text"><strong>WarmRoute Network</strong><small>Bengaluru region</small></span><ChevronDown size={15} aria-hidden="true" /></div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navSections.map((item) => {
            const Icon = sectionIcons[item.icon]
            return <button key={item.id} className={`nav-link ${section === item.id ? 'active' : ''}`} onClick={() => openSection(item.id)} aria-current={section === item.id ? 'page' : undefined}><Icon size={17} strokeWidth={1.8} aria-hidden="true" /><span>{item.label}</span>{item.id === 'requests' && urgentRequests > 0 ? <span className="nav-count">{urgentRequests}</span> : null}</button>
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="impact-note"><div className="impact-icon"><HandHeart size={17} /></div><p><strong>Warmth moves together.</strong><span>One shared view. More lives reached.</span></p></div>
          <div className="sidebar-user"><div className="user-avatar">{role === 'Volunteer' ? 'AR' : role === 'Shelter' ? 'AS' : 'SW'}</div><div className="sidebar-user-copy"><strong>{role === 'Volunteer' ? 'Ananya Rao' : role === 'Shelter' ? 'Asha Shelter' : 'Seva Winter Hub'}</strong><small>{role} · Demo mode</small></div><ChevronDown size={15} /></div>
        </div>
      </aside>

      {mobileNavOpen ? <button className="mobile-scrim" aria-label="Close navigation overlay" onClick={() => setMobileNavOpen(false)} /> : null}

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-start"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><Menu size={19} /></button><span className="breadcrumb">Workspace</span><ChevronRight size={14} className="breadcrumb-chevron" /><span className="breadcrumb-current">{activeTitle}</span></div>
          <div className="topbar-actions"><span className="live-indicator"><span />Demo data</span><label className="role-control"><span>View as</span><select value={role} onChange={(event) => setRole(event.target.value)} aria-label="Demo role switcher"><option>Donation Centre</option><option>Shelter</option><option>Volunteer</option></select></label><button className="icon-button notification-button" aria-label="View activity" onClick={() => openSection('activity')}><Bell size={17} /><span className="notification-dot" /></button><button className="help-button" onClick={() => notify('WarmRoute demo · changes reset when this page reloads')}><CircleHelp size={16} />Help</button></div>
        </header>

        <main className="content-area">
          {section === 'overview' ? <>
            <section className="overview-hero">
              <div className="overview-hero-copy">
                <PageTitle eyebrow="BENGALURU · WINTER RELIEF NETWORK" title={`Good morning, ${role === 'Volunteer' ? 'Ananya' : role === 'Shelter' ? 'Asha' : 'Seva'}`} description={role === 'Volunteer' ? 'Your next delivery is the difference between a cold night and a warm one.' : role === 'Shelter' ? 'Keep your shelter requests up to date and follow every incoming delivery.' : 'A clear view of your winter inventory, urgent needs, and deliveries in motion.'} action={role === 'Volunteer' ? <button className="button button-primary" onClick={() => openSection('volunteer')}><HandHeart size={15} />Find a delivery</button> : role === 'Shelter' ? <button className="button button-primary" onClick={() => { openSection('requests'); setRequestFormOpen(true) }}><Plus size={15} />Create a request</button> : <button className="button button-primary" onClick={() => { openSection('inventory'); setInventoryFormOpen(true) }}><Plus size={15} />Add donation</button>} />
              </div>
              <Image src="/images/warmroute-winter-relief.png" alt="Volunteers organizing blankets and winter jackets for local shelters" width={768} height={512} priority className="overview-hero-image" />
            </section>
            <div className="metrics-grid">
              <MetricCard label="Items donated" value={formatNumber(totalStock)} detail="Across 3 donation centres" icon={Boxes} trend="12%" />
              <MetricCard label="Available to allocate" value={formatNumber(availableStock)} detail={`${donations.reduce((sum, d) => sum + d.reserved, 0)} reserved for delivery`} icon={PackageCheck} />
              <MetricCard label="Open requests" value={formatNumber(openRequests.length)} detail={`${urgentRequests} critical need${urgentRequests === 1 ? '' : 's'} to address`} icon={ClipboardList} />
              <MetricCard label="Active deliveries" value={formatNumber(activeDeliveries)} detail={`${completedDeliveries} completed in this demo`} icon={Truck} trend="8%" />
            </div>
            <section className="overview-grid">
              <div className="panel requests-panel"><div className="panel-heading"><div><p className="eyebrow">NEEDS YOUR ATTENTION</p><h2>Priority requests</h2></div><button className="text-button" onClick={() => openSection('requests')}>View all <ArrowRight size={14} /></button></div>
                {openRequests.length ? <div className="request-list">{openRequests.slice(0, 4).map((request) => <div className="request-row" key={request.id}><span className="request-item-mark"><Boxes size={17} /></span><div className="request-main"><strong>{request.shelter}</strong><span>{request.quantity - request.fulfilled} {request.item.toLowerCase()} still unfulfilled · {request.location.split(',')[0]}</span></div><span className={urgencyClass(request.urgency)}>{request.urgency}</span><button className="row-arrow" aria-label={`Open ${request.id}`} onClick={() => openSection('requests')}><ArrowRight size={15} /></button></div>)}</div> : <EmptyState title="All requests covered" detail="New shelter requests will appear here." />}
                <div className="allocation-callout"><div className="allocation-callout-icon"><Route size={18} /></div><div><strong>Make every donation count</strong><span>Run transparent, urgency-first matching across centres.</span></div><button className="button button-primary" onClick={() => { openSection('allocation'); runAllocation() }}>Run allocation <ArrowRight size={15} /></button></div>
              </div>
              <div className="panel delivery-panel"><div className="panel-heading"><div><p className="eyebrow">ON THE MOVE</p><h2>Delivery pulse</h2></div><button className="icon-button panel-menu" aria-label="Open deliveries" onClick={() => openSection('deliveries')}><ArrowRight size={16} /></button></div><div className="delivery-count"><strong>{activeDeliveries}</strong><span>active tasks</span></div><div className="delivery-progress"><span style={{ width: `${deliveries.length ? (completedDeliveries / deliveries.length) * 100 : 0}%` }} /></div><div className="delivery-stages"><span><i className="stage-dot pending-dot" />Pending <b>{deliveries.filter((d) => d.status === 'Pending').length}</b></span><span><i className="stage-dot assigned-dot" />Assigned <b>{deliveries.filter((d) => d.status === 'Assigned').length}</b></span><span><i className="stage-dot picked-dot" />Picked up <b>{deliveries.filter((d) => d.status === 'Picked Up').length}</b></span></div><div className="panel-footnote"><ShieldCheck size={15} />Delivery status is shared with the network</div></div>
            </section>
            <section className="bottom-grid"><div className="panel stock-panel"><div className="panel-heading"><div><p className="eyebrow">SUPPLY SNAPSHOT</p><h2>Stock by item</h2></div><button className="text-button" onClick={() => openSection('inventory')}>Inventory <ArrowRight size={14} /></button></div><StockBars donations={donations} /></div><div className="panel activity-panel"><div className="panel-heading"><div><p className="eyebrow">LATEST UPDATES</p><h2>Network activity</h2></div><button className="text-button" onClick={() => openSection('activity')}>See all <ArrowRight size={14} /></button></div><ActivityList activities={activities.slice(0, 3)} /></div></section>
          </> : null}

          {section === 'inventory' ? <>
            <PageTitle eyebrow="SUPPLY NETWORK" title="Donation inventory" description="Track winter essentials across every participating donation centre." action={<button className="button button-primary" onClick={() => setInventoryFormOpen((open) => !open)}><Plus size={16} />Add donation</button>} />
            <div className="inventory-summary"><div><span>On hand</span><strong>{formatNumber(totalStock)} <small>items</small></strong></div><div><span>Available</span><strong>{formatNumber(availableStock)} <small>items</small></strong></div><div><span>Reserved</span><strong>{formatNumber(totalStock - availableStock)} <small>items</small></strong></div></div>
            {inventoryFormOpen ? <form className="inline-form" onSubmit={submitDonation}><div className="inline-form-heading"><div><strong>Record a donation</strong><span>Add available winter supplies to the demo network.</span></div><button type="button" className="icon-button" aria-label="Close form" onClick={() => setInventoryFormOpen(false)}><X size={16} /></button></div><div className="form-grid"><FormField label="Donation centre"><input name="centre" required placeholder="e.g. Seva Winter Hub" /></FormField><FormField label="Location"><input name="location" required placeholder="Area, city" defaultValue="Bengaluru" /></FormField><FormField label="Item"><select name="item">{itemTypes.map((item) => <option key={item}>{item}</option>)}</select></FormField><FormField label="Quantity"><input name="quantity" type="number" required min="1" max="5000" defaultValue="10" /></FormField><button className="button button-primary form-submit" type="submit">Save donation</button></div></form> : null}
            <div className="panel table-panel"><TableToolbar search={search} setSearch={setSearch} placeholder="Search centre, item or location" /><div className="table-wrap"><table><thead><tr><th>DONATION</th><th>ITEM</th><th>ON HAND</th><th>AVAILABLE</th><th>LOCATION</th><th>UPDATED</th></tr></thead><tbody>{filteredDonations.map((donation) => <tr key={donation.id}><td><div className="table-primary">{donation.centre}<small>{donation.id}</small></div></td><td><span className="item-chip"><Boxes size={14} />{donation.item}</span></td><td>{donation.onHand}</td><td><strong>{donation.onHand - donation.reserved}</strong>{donation.reserved > 0 ? <small className="reserved-note">{donation.reserved} reserved</small> : null}</td><td><span className="location-cell"><MapPin size={13} />{donation.location}</span></td><td className="muted-cell">{donation.updated}</td></tr>)}</tbody></table>{filteredDonations.length === 0 ? <EmptyState title="No matching donations" detail="Try another search, or add a donation." /> : null}</div><div className="table-footer">Showing {filteredDonations.length} of {donations.length} donation records <span>Demo session · changes are temporary</span></div></div>
          </> : null}

          {section === 'requests' ? <>
            <PageTitle eyebrow="SHELTER NEEDS" title="Shelter requests" description="Understand what’s needed, where, and how urgently it’s needed." action={<button className="button button-primary" onClick={() => setRequestFormOpen((open) => !open)}><Plus size={16} />New request</button>} />
            <div className="request-summary"><div><span>Open requests</span><strong>{openRequests.length}</strong></div><div><span>Critical</span><strong className="summary-urgent">{urgentRequests}</strong></div><div><span>Units still needed</span><strong>{formatNumber(openRequests.reduce((sum, request) => sum + request.quantity - request.fulfilled, 0))}</strong></div></div>
            {requestFormOpen ? <form className="inline-form" onSubmit={submitRequest}><div className="inline-form-heading"><div><strong>Create a shelter request</strong><span>Urgency determines the order of allocation recommendations.</span></div><button type="button" className="icon-button" aria-label="Close form" onClick={() => setRequestFormOpen(false)}><X size={16} /></button></div><div className="form-grid"><FormField label="Shelter"><input name="shelter" required placeholder="Shelter or relief centre" /></FormField><FormField label="Location"><input name="location" required placeholder="Area, city" defaultValue="Bengaluru" /></FormField><FormField label="Item"><select name="item">{itemTypes.map((item) => <option key={item}>{item}</option>)}</select></FormField><FormField label="Quantity"><input name="quantity" type="number" required min="1" max="5000" defaultValue="10" /></FormField><FormField label="Urgency"><select name="urgency"><option>Normal</option><option>High</option><option>Critical</option></select></FormField><button className="button button-primary form-submit" type="submit">Submit request</button></div></form> : null}
            <WarmRouteMap mode="requests" requests={requests} selectedId={selectedRequestId} onSelect={setSelectedRequestId} />
            <div className="panel table-panel"><TableToolbar search={search} setSearch={setSearch} placeholder="Search shelter, item or location" /><div className="table-wrap"><table><thead><tr><th>REQUEST</th><th>ITEM</th><th>REQUESTED</th><th>FULFILLED</th><th>URGENCY</th><th>STATUS</th><th>CREATED</th></tr></thead><tbody>{filteredRequests.map((request) => { const left = request.quantity - request.fulfilled; const fulfilled = left <= 0; return <tr key={request.id}><td><div className="table-primary">{request.shelter}<small>{request.id} · {request.location}</small></div></td><td>{request.item}</td><td>{request.quantity}</td><td><strong>{request.fulfilled}</strong><small className="reserved-note">{request.allocated} allocated</small></td><td><span className={urgencyClass(request.urgency)}>{request.urgency}</span></td><td><span className={`request-status ${fulfilled ? 'complete' : request.allocated ? 'in-progress' : ''}`}><i />{fulfilled ? 'Fulfilled' : request.allocated ? 'In progress' : 'Open'}</span></td><td className="muted-cell">{request.created}</td></tr> })}</tbody></table>{filteredRequests.length === 0 ? <EmptyState title="No matching requests" detail="Try another search, or create a request." /> : null}</div><div className="table-footer">Prioritisation is deterministic: Critical → High → Normal <span>Quantities update as demo deliveries complete</span></div></div>
          </> : null}

          {section === 'allocation' ? <>
            <PageTitle eyebrow="FAIR, TRANSPARENT MATCHING" title="Smart allocation" description="Match available winter supplies to the most urgent shelter needs." action={<button className="button button-primary" onClick={runAllocation}><Route size={16} />Run allocation</button>} />
            <div className="allocation-intro"><div className="allocation-large-icon"><Route size={22} /></div><div><strong>How recommendations work</strong><p>Requests are ranked by urgency, then matched to the same item type from available centres. The engine combines stock across centres, reserves only what exists, and leaves any shortfall visible.</p></div><span className="algorithm-tag">DETERMINISTIC · NO AI</span></div>
            <div className="allocation-stats"><span><b>{allocatableRequests.length}</b> unallocated needs</span><span><b>{availableStock}</b> items available</span><span><b>{deliveries.filter((d) => d.status === 'Pending').length}</b> tasks awaiting volunteers</span></div>
            <div className="recommendation-list">{[...allocatableRequests].sort((a,b) => urgencyRank[a.urgency] - urgencyRank[b.urgency]).map((request) => { const pending = request.quantity - request.fulfilled - request.allocated; const matches = donations.filter((donation) => donation.item === request.item && donation.onHand - donation.reserved > 0); const possible = matches.reduce((sum, donation) => sum + donation.onHand - donation.reserved, 0); const coverable = Math.min(pending, possible); return <article className="recommendation-card" key={request.id}><div className="recommendation-header"><span className={urgencyClass(request.urgency)}>{request.urgency} priority</span><span className="request-ref">{request.id}</span></div><div className="recommendation-body"><div><p className="eyebrow">SHELTER NEED</p><h3>{request.shelter}</h3><span>{pending} {request.item.toLowerCase()} still needed · {request.location}</span></div><ArrowRight size={20} className="recommendation-arrow" /><div><p className="eyebrow">AVAILABLE MATCH</p><h3>{coverable} of {pending} units</h3><span>{matches.length ? `${matches.length} centre${matches.length === 1 ? '' : 's'} can contribute` : 'No matching stock is available'}</span></div><span className={`match-label ${coverable === pending ? 'match-full' : coverable > 0 ? 'match-partial' : 'match-none'}`}>{coverable === pending ? 'Full match' : coverable > 0 ? 'Partial match' : 'No stock'}</span></div><div className="recommendation-footer"><span>{matches.length ? matches.map((donation) => `${donation.centre} · ${donation.onHand - donation.reserved}`).join('  /  ') : 'Add matching inventory to create a recommendation'}</span>{coverable > 0 ? <span className="allocation-reason"><Check size={13} />Ranked by {request.urgency.toLowerCase()} urgency and available stock</span> : null}</div></article> })}{allocatableRequests.length === 0 ? <EmptyState title="No unallocated requests" detail="Open requests are already matched to available stock." /> : null}</div>
            <div className="allocation-warning"><ShieldCheck size={17} /><span><strong>Safe by design in this demo.</strong> Allocations reserve stock within this browser session. Concurrent-claim protection requires the AWS backend’s conditional writes and is not simulated as production-safe.</span></div>
          </> : null}

          {section === 'volunteer' ? <>
            <PageTitle eyebrow="COMMUNITY IN MOTION" title="Volunteer portal" description="Claim a nearby delivery and help winter essentials reach people who need them." />
            <div className="volunteer-banner"><div className="volunteer-banner-icon"><HandHeart size={24} /></div><div><p className="eyebrow">VOLUNTEER VIEW · DEMO ROLE</p><h2>Small journeys. Warmer nights.</h2><span>Tasks below are generated from demo allocation recommendations.</span></div><div className="volunteer-available"><i />Available to help</div></div>
            <div className="section-subheading"><div><h2>Available delivery tasks</h2><span>{pendingDeliveries.length} tasks waiting for a volunteer</span></div><span className="demo-only-tag">DEMO MODE</span></div>
            {pendingDeliveries.length ? <div className="volunteer-task-list">{pendingDeliveries.map((delivery) => <article className="volunteer-task" key={delivery.id}><div className="task-icon"><PackageCheck size={20} /></div><div className="task-main"><span className="task-ref">{delivery.id} · {delivery.item}</span><h3>{delivery.centre} <ArrowRight size={14} /> {delivery.shelter}</h3><div className="task-meta"><span><MapPin size={13} />Pickup: {delivery.location}</span><span><Boxes size={13} />{delivery.quantity} items</span></div></div><button className="button button-primary" onClick={() => claimDelivery(delivery.id)}><HandHeart size={15} />Claim task</button></article>)}</div> : <div className="panel"><EmptyState title="No tasks waiting right now" detail="Run allocation to create tasks from open requests and available stock." /></div>}
            <div className="claim-note"><ShieldCheck size={16} /><span>In the production AWS backend, a conditional write prevents two volunteers from claiming the same delivery. Demo claims are temporary and single-session only.</span></div>
          </> : null}

          {section === 'deliveries' ? <>
            <PageTitle eyebrow="LAST MILE, MADE VISIBLE" title="Delivery tracking" description="Follow each winter supply handoff from assignment through delivery." />
            <div className="delivery-summary"><div><span>Pending</span><strong>{deliveries.filter((d) => d.status === 'Pending').length}</strong></div><div><span>Assigned</span><strong>{deliveries.filter((d) => d.status === 'Assigned').length}</strong></div><div><span>Picked up</span><strong>{deliveries.filter((d) => d.status === 'Picked Up').length}</strong></div><div><span>Delivered</span><strong>{completedDeliveries}</strong></div></div>
            <WarmRouteMap mode="tracking" deliveries={deliveries} requests={requests} />
            <div className="delivery-board">{deliveries.map((delivery) => <article className="delivery-card" key={delivery.id}><div className="delivery-card-top"><span className="task-ref">{delivery.id} · {delivery.requestId}</span><span className={statusClass(delivery.status)}><i />{delivery.status}</span></div><h3>{delivery.quantity} {delivery.item.toLowerCase()}</h3><div className="delivery-route"><div><span className="route-node pickup-node" /><p><small>PICKUP</small><strong>{delivery.centre}</strong><span>{delivery.location}</span></p></div><div className="route-line" /><div><span className="route-node drop-node" /><p><small>DROP-OFF</small><strong>{delivery.shelter}</strong><span>{requests.find((request) => request.id === delivery.requestId)?.location ?? 'Bengaluru'}</span></p></div></div><div className="delivery-card-footer"><span className="volunteer-name"><span className="mini-avatar">{delivery.volunteer ? delivery.volunteer.slice(0,1) : '—'}</span>{delivery.volunteer ?? 'Volunteer unassigned'}</span>{delivery.status === 'Pending' ? <button className="button button-outline button-small" onClick={() => { openSection('volunteer'); notify('Switch to the Volunteer role to claim this task') }}>Needs volunteer <ArrowRight size={13} /></button> : delivery.status !== 'Delivered' ? <button className="button button-primary button-small" onClick={() => advanceDelivery(delivery.id)}>{delivery.status === 'Assigned' ? 'Mark picked up' : 'Mark delivered'}<ArrowRight size={13} /></button> : <span className="delivered-confirm"><CheckCircle2 size={15} />Complete</span>}</div></article>)}</div>
            {deliveries.length === 0 ? <div className="panel"><EmptyState title="No deliveries yet" detail="Run allocation after adding requests and inventory." /></div> : null}
          </> : null}

          {section === 'activity' ? <>
            <PageTitle eyebrow="A SHARED VIEW OF EVERY STEP" title="Network activity" description="A transparent history of requests, allocations, claims, and completed deliveries." action={<button className="button button-outline" onClick={() => notify('Activity export is not enabled in this demo')}><Download size={15} />Export</button>} />
            <div className="activity-filters">{['All activity', 'Requests', 'Allocations', 'Deliveries'].map((filter) => <button key={filter} type="button" className={`filter-pill ${activityFilter === filter ? 'selected' : ''}`} aria-pressed={activityFilter === filter} onClick={() => setActivityFilter(filter)}>{filter}</button>)}<span className="date-range"><Clock3 size={14} />Latest updates</span></div>
            <div className="panel full-activity-panel"><div className="activity-day-label">BENGALURU NETWORK · DEMO HISTORY</div><ActivityList activities={visibleActivities} extended /></div>
          </> : null}

          <footer className="app-footer"><span>WarmRoute · Every blanket finds its way home.</span><span><i />Demo mode · Data resets when you reload</span></footer>
        </main>
      </div>

      {toast ? <div className="toast-message" role="status"><CheckCircle2 size={17} />{toast}<button aria-label="Dismiss notification" onClick={() => setToast('')}><X size={15} /></button></div> : null}
    </div>
  )
}

function StockBars({ donations }: { donations: Donation[] }) {
  const grouped = donations.reduce<Record<string, number>>((groups, donation) => {
    groups[donation.item] = (groups[donation.item] ?? 0) + donation.onHand - donation.reserved
    return groups
  }, {})
  const max = Math.max(...Object.values(grouped), 1)
  return <div className="stock-bars">{Object.entries(grouped).map(([item, count], index) => <div className="stock-row" key={item}><span>{item}</span><div className="stock-track"><i style={{ width: `${(count / max) * 100}%` }} /></div><strong>{count}</strong><span className="stock-trend">{index === 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}</span></div>)}</div>
}

function ActivityList({ activities, extended = false }: { activities: Activity[]; extended?: boolean }) {
  if (!activities.length) return <EmptyState title="Nothing to show yet" detail="Network updates will appear here." />
  return <div className={`activity-list ${extended ? 'activity-list-extended' : ''}`}>{activities.map((activity, index) => <div className="activity-row" key={activity.id}><span className={`activity-marker activity-marker-${index % 3}`}><i /></span><div className="activity-copy"><strong>{activity.title}</strong><span>{activity.detail}</span></div><time>{activity.time}</time></div>)}</div>
}

function TableToolbar({ search, setSearch, placeholder }: { search: string; setSearch: (value: string) => void; placeholder: string }) {
  return <div className="table-toolbar"><label className="search-field"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={placeholder} aria-label={placeholder} /></label><button className="filter-button" onClick={() => setSearch('')}><ArrowDownLeft size={14} />Reset search</button></div>
}

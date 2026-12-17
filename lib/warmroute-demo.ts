export type ItemType = 'Blankets' | 'Jackets' | 'Thermal kits' | 'Sleeping bags'
export type Urgency = 'Critical' | 'High' | 'Normal'
export type DeliveryStatus = 'Pending' | 'Assigned' | 'Picked Up' | 'Delivered'

export type Donation = {
  id: string
  centre: string
  location: string
  item: ItemType
  onHand: number
  reserved: number
  updated: string
}

export type ShelterRequest = {
  id: string
  shelter: string
  location: string
  item: ItemType
  quantity: number
  fulfilled: number
  allocated: number
  urgency: Urgency
  created: string
}

export type Delivery = {
  id: string
  requestId: string
  shelter: string
  centre: string
  location: string
  item: ItemType
  quantity: number
  status: DeliveryStatus
  volunteer: string | null
  sourceDonationId: string
}

export type Activity = {
  id: string
  title: string
  detail: string
  time: string
}

export const itemTypes: ItemType[] = ['Blankets', 'Jackets', 'Thermal kits', 'Sleeping bags']

export const initialDonations: Donation[] = [
  { id: 'DON-1048', centre: 'Seva Winter Hub', location: 'Indiranagar, Bengaluru', item: 'Blankets', onHand: 20, reserved: 0, updated: '8 min ago' },
  { id: 'DON-1047', centre: 'Hope Collective', location: 'Koramangala, Bengaluru', item: 'Blankets', onHand: 25, reserved: 0, updated: '22 min ago' },
  { id: 'DON-1046', centre: 'North Star Foundation', location: 'Whitefield, Bengaluru', item: 'Jackets', onHand: 15, reserved: 0, updated: '46 min ago' },
  { id: 'DON-1045', centre: 'Seva Winter Hub', location: 'Indiranagar, Bengaluru', item: 'Thermal kits', onHand: 12, reserved: 2, updated: '1 hr ago' },
  { id: 'DON-1044', centre: 'Hope Collective', location: 'Koramangala, Bengaluru', item: 'Jackets', onHand: 8, reserved: 3, updated: '2 hrs ago' },
]

export const initialRequests: ShelterRequest[] = [
  { id: 'REQ-2086', shelter: 'Asha Night Shelter', location: 'Shivajinagar, Bengaluru', item: 'Blankets', quantity: 30, fulfilled: 0, allocated: 0, urgency: 'Critical', created: 'Today, 9:42 AM' },
  { id: 'REQ-2085', shelter: 'St. Mary’s Relief Centre', location: 'Frazer Town, Bengaluru', item: 'Jackets', quantity: 15, fulfilled: 0, allocated: 3, urgency: 'High', created: 'Today, 9:18 AM' },
  { id: 'REQ-2084', shelter: 'Asha Night Shelter', location: 'Shivajinagar, Bengaluru', item: 'Thermal kits', quantity: 10, fulfilled: 0, allocated: 2, urgency: 'Normal', created: 'Yesterday' },
]

export const initialDeliveries: Delivery[] = [
  { id: 'DLV-0312', requestId: 'REQ-2084', shelter: 'Asha Night Shelter', centre: 'Seva Winter Hub', location: 'Indiranagar, Bengaluru', item: 'Thermal kits', quantity: 2, status: 'Picked Up', volunteer: 'Ananya R.', sourceDonationId: 'DON-1045' },
  { id: 'DLV-0311', requestId: 'REQ-2085', shelter: 'St. Mary’s Relief Centre', centre: 'Hope Collective', location: 'Koramangala, Bengaluru', item: 'Jackets', quantity: 3, status: 'Assigned', volunteer: 'Rohan K.', sourceDonationId: 'DON-1044' },
]

export const initialActivity: Activity[] = [
  { id: 'ACT-8', title: 'Request received', detail: 'Asha Night Shelter · 30 blankets · Critical', time: '9:42 AM' },
  { id: 'ACT-7', title: 'Delivery picked up', detail: '2 thermal kits · Ananya R. · DLV-0312', time: '9:16 AM' },
  { id: 'ACT-6', title: 'Donation added', detail: '12 thermal kits · Seva Winter Hub', time: '8:58 AM' },
  { id: 'ACT-5', title: 'Volunteer assigned', detail: 'Rohan K. · 3 jackets · DLV-0311', time: '8:34 AM' },
]

export const navSections = [
  { id: 'overview', label: 'Overview', icon: 'layout' },
  { id: 'inventory', label: 'Donation inventory', icon: 'boxes' },
  { id: 'requests', label: 'Shelter requests', icon: 'clipboard' },
  { id: 'allocation', label: 'Smart allocation', icon: 'route' },
  { id: 'volunteer', label: 'Volunteer portal', icon: 'hands' },
  { id: 'deliveries', label: 'Delivery tracking', icon: 'truck' },
  { id: 'activity', label: 'Activity', icon: 'activity' },
] as const

export type SectionId = (typeof navSections)[number]['id']

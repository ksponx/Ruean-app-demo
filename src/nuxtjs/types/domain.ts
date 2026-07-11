// Domain types mirroring the data model in the spec (§5).
// Amounts are integers in satang (1 THB = 100 satang).

export type UnitRole = 'owner' | 'tenant' | 'member'
export type RelationshipStatus = 'pending' | 'active' | 'ended' | 'rejected'
export type StaffRoleName = 'admin' | 'staff'

export type ParcelStatus = 'pending' | 'received'
export type BillType = 'common_fee' | 'water' | 'electricity' | 'other'
export type BillStatus = 'unpaid' | 'under_review' | 'paid' | 'overdue' | 'void'
export type PaymentMethod = 'promptpay_qr' | 'bank_slip' | 'cash'
export type PaymentStatus = 'submitted' | 'verified' | 'rejected'
export type ContractorType = 'plumbing' | 'electrical' | 'aircon' | 'general'
export type TicketLocation = 'in_unit' | 'common_area'
export type TicketStatus = 'open' | 'assigned' | 'in_progress' | 'done' | 'closed' | 'cancelled'
export type PaidBy = 'resident' | 'juristic'

export interface Project {
  id: string
  name: string
  address_text?: string
  line_oa_channel_id: string
  liff_id: string
  promptpay_id?: string
  settings?: Record<string, unknown>
}

export interface Profile {
  id: string
  line_user_id: string
  name: string
  email?: string | null
  phone?: string | null
  picture_url?: string | null
  notify_optout: boolean
}

export interface Address {
  id: string
  project_id: string
  building?: string
  floor?: string
  room_number: string
  address_detail?: string
  area_sqm?: number
}

export interface Relationship {
  id: string
  profile_id: string
  address_id: string
  role: UnitRole
  status: RelationshipStatus
  approved_by?: string | null
  started_at?: string | null
  ended_at?: string | null
}

export interface StaffRole {
  id: string
  project_id: string
  profile_id: string
  role: StaffRoleName
  active: boolean
}

export interface Parcel {
  id: string
  address_id: string
  carrier?: string
  tracking_no?: string
  note?: string
  photo_url?: string
  status: ParcelStatus
  arrived_at: string
  received_at?: string | null
  received_by?: string | null
  logged_by: string
}

export interface Bill {
  id: string
  address_id: string
  type: BillType
  name: string
  amount: number
  period: string   // ISO date, first day of billing month
  due_date: string
  status: BillStatus
  paid_at?: string | null
  issued_by: string
}

export interface Payment {
  id: string
  bill_id: string
  profile_id: string
  method: PaymentMethod
  amount: number
  slip_url?: string
  status: PaymentStatus
  reject_reason?: string | null
  paid_at?: string | null
  verified_by?: string | null
  created_at: string
}

export interface Contractor {
  id: string
  project_id: string
  name: string
  type: ContractorType
  detail?: string
  phone: string
  rating_avg?: number | null
  active: boolean
}

export interface MaintenanceTicket {
  id: string
  relationship_id: string
  contractor_id?: string | null
  title: string
  detail: string
  photo_urls?: string[]
  location: TicketLocation
  status: TicketStatus
  amount?: number | null
  paid_by?: PaidBy | null
  scheduled_at?: string | null
  rating?: number | null
  assigned_by?: string | null
  closed_by?: string | null
  created_at: string
}

export interface Announcement {
  id: string
  project_id: string
  title: string
  body: string
  pinned: boolean
  published_at?: string | null
  created_by: string
}

// ---- session shapes returned to the client ----
export interface SessionRelationship {
  id: string
  address_id: string
  role: UnitRole
  status: RelationshipStatus
  unit_label: string
}
export interface SessionStaffRole {
  project_id: string
  role: StaffRoleName
}
export interface MePayload {
  profile: Profile
  relationships: SessionRelationship[]
  staff_roles: SessionStaffRole[]
}

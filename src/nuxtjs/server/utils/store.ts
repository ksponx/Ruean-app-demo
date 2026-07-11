import { randomUUID } from 'node:crypto'
import type {
  Project, Profile, Address, Relationship, StaffRole, Parcel, Bill,
  Payment, Contractor, MaintenanceTicket, Announcement
} from '~/types/domain'

// ---------------------------------------------------------------------------
// In-memory data store. A singleton that lives for the life of the Nitro
// process (resets on restart). Swap these arrays for real Postgres queries
// (see server/db/schema.sql) in production — the shapes are identical.
// ---------------------------------------------------------------------------

export const newId = () => randomUUID()
export const nowISO = () => new Date().toISOString()

interface DB {
  projects: Project[]
  profiles: Profile[]
  addresses: Address[]
  relationships: Relationship[]
  staffRoles: StaffRole[]
  parcels: Parcel[]
  bills: Bill[]
  payments: Payment[]
  contractors: Contractor[]
  tickets: MaintenanceTicket[]
  announcements: Announcement[]
  invites: { code: string; address_id: string; role: 'member' | 'tenant'; expires_at: string; created_by: string }[]
  notifications: { id: string; profile_id: string; kind: string; ref_type: string; ref_id: string; sent_at: string; ok: boolean }[]
}

function seed (): DB {
  const P = 'proj_ruean'
  const addr = (id: string, building: string, floor: string, room: string, area: number): Address =>
    ({ id, project_id: P, building, floor, room_number: room, area_sqm: area })

  const project: Project = {
    id: P,
    name: 'Ruean Residence Ratchada',
    address_text: '199 Ratchadaphisek Rd, Din Daeng, Bangkok 10400',
    line_oa_channel_id: '2000000001',
    liff_id: '2000000001-abcdefgh',
    promptpay_id: '0899999999',
    settings: { due_day: 5, common_fee_rate_satang_per_sqm: 3500, locale: 'th' }
  }

  const profiles: Profile[] = [
    { id: 'prof_ploy',   line_user_id: 'Uploy',   name: 'Ploy Srisai',      phone: '0812345678', picture_url: '', notify_optout: false },
    { id: 'prof_beam',   line_user_id: 'Ubeam',   name: 'Beam Srisai',      phone: '0898887777', picture_url: '', notify_optout: false },
    { id: 'prof_wichai', line_user_id: 'Uwichai', name: 'Wichai Meesap',    phone: '0817776666', picture_url: '', notify_optout: false },
    { id: 'prof_kan',    line_user_id: 'Ukan',    name: 'Kanya Thongdee',   phone: '0854443333', picture_url: '', notify_optout: false },
    { id: 'prof_anan',   line_user_id: 'Uanan',   name: 'Anan Wattana',     phone: '021234567',  picture_url: '', notify_optout: false },
    { id: 'prof_nid',    line_user_id: 'Unid',    name: 'Nid Charoenporn',  phone: '021234568',  picture_url: '', notify_optout: false }
  ]

  const addresses: Address[] = [
    addr('addr_302', 'A', '3', '25/302', 45),
    addr('addr_303', 'A', '3', '25/303', 45),
    addr('addr_708', 'A', '7', '25/708', 62),
    addr('addr_1102', 'B', '11', '25/1102', 88)
  ]

  const relationships: Relationship[] = [
    { id: 'rel_ploy_302',   profile_id: 'prof_ploy',   address_id: 'addr_302', role: 'owner',  status: 'active', approved_by: 'prof_anan', started_at: '2025-01-10T00:00:00Z' },
    { id: 'rel_beam_302',   profile_id: 'prof_beam',   address_id: 'addr_302', role: 'member', status: 'active', approved_by: 'prof_ploy', started_at: '2025-02-01T00:00:00Z' },
    { id: 'rel_wichai_708', profile_id: 'prof_wichai', address_id: 'addr_708', role: 'owner',  status: 'active', approved_by: 'prof_anan', started_at: '2024-11-05T00:00:00Z' },
    // pending claim → shows in the staff approval queue
    { id: 'rel_kan_1102',   profile_id: 'prof_kan',    address_id: 'addr_1102', role: 'owner', status: 'pending', started_at: '2026-07-10T09:00:00Z' }
  ]

  const staffRoles: StaffRole[] = [
    { id: 'staff_anan', project_id: P, profile_id: 'prof_anan', role: 'admin', active: true },
    { id: 'staff_nid',  project_id: P, profile_id: 'prof_nid',  role: 'staff', active: true }
  ]

  const contractors: Contractor[] = [
    { id: 'con_plumb', project_id: P, name: 'ช่างสมศักดิ์ (ประปา)',  type: 'plumbing',   phone: '0811110001', detail: 'น้ำรั่ว ท่อตัน สุขภัณฑ์', rating_avg: 4.7, active: true },
    { id: 'con_elec',  project_id: P, name: 'ช่างไชยา (ไฟฟ้า)',      type: 'electrical', phone: '0811110002', detail: 'ไฟ ปลั๊ก เบรกเกอร์',   rating_avg: 4.5, active: true },
    { id: 'con_ac',    project_id: P, name: 'CoolTech แอร์เซอร์วิส', type: 'aircon',     phone: '0811110003', detail: 'ล้าง/ซ่อมแอร์',       rating_avg: 4.8, active: true },
    { id: 'con_gen',   project_id: P, name: 'Fix-it งานทั่วไป',       type: 'general',    phone: '0811110004', detail: 'งานซ่อมทั่วไป',       rating_avg: 4.3, active: true }
  ]

  const parcels: Parcel[] = [
    { id: 'par_1', address_id: 'addr_302', carrier: 'Flash Express', tracking_no: 'FL1234567890', note: 'กล่องเล็ก', status: 'pending', arrived_at: '2026-07-11T02:30:00Z', logged_by: 'prof_nid' },
    { id: 'par_2', address_id: 'addr_302', carrier: 'Kerry',         tracking_no: 'KE9876543210', note: 'ซองเอกสาร', status: 'pending', arrived_at: '2026-07-10T08:10:00Z', logged_by: 'prof_nid' },
    { id: 'par_3', address_id: 'addr_708', carrier: 'ไปรษณีย์ไทย',    tracking_no: 'TH5555000011', status: 'received', arrived_at: '2026-07-06T04:00:00Z', received_at: '2026-07-06T11:20:00Z', received_by: 'prof_wichai', logged_by: 'prof_nid' }
  ]

  const bills: Bill[] = [
    { id: 'bill_302_cf', address_id: 'addr_302', type: 'common_fee', name: 'ค่าส่วนกลาง ก.ค. 2569', amount: 157500, period: '2026-07-01', due_date: '2026-07-05', status: 'overdue', issued_by: 'prof_anan' },
    { id: 'bill_302_wt', address_id: 'addr_302', type: 'water',      name: 'ค่าน้ำ ก.ค. 2569',       amount: 18500,  period: '2026-07-01', due_date: '2026-07-15', status: 'unpaid',  issued_by: 'prof_anan' },
    { id: 'bill_708_cf', address_id: 'addr_708', type: 'common_fee', name: 'ค่าส่วนกลาง ก.ค. 2569', amount: 217000, period: '2026-07-01', due_date: '2026-07-05', status: 'under_review', issued_by: 'prof_anan' },
    { id: 'bill_302_prev', address_id: 'addr_302', type: 'common_fee', name: 'ค่าส่วนกลาง มิ.ย. 2569', amount: 157500, period: '2026-06-01', due_date: '2026-06-05', status: 'paid', paid_at: '2026-06-03T05:00:00Z', issued_by: 'prof_anan' }
  ]

  const payments: Payment[] = [
    // a submitted slip on the 708 common fee → shows in staff verify queue
    { id: 'pay_708', bill_id: 'bill_708_cf', profile_id: 'prof_wichai', method: 'bank_slip', amount: 217000, slip_url: 'https://placehold.co/400x600?text=Slip', status: 'submitted', paid_at: '2026-07-08T03:00:00Z', created_at: '2026-07-08T03:05:00Z' },
    { id: 'pay_302_prev', bill_id: 'bill_302_prev', profile_id: 'prof_ploy', method: 'bank_slip', amount: 157500, status: 'verified', paid_at: '2026-06-03T05:00:00Z', verified_by: 'prof_nid', created_at: '2026-06-03T05:10:00Z' }
  ]

  const tickets: MaintenanceTicket[] = [
    { id: 'tk_1', relationship_id: 'rel_ploy_302', title: 'ก๊อกน้ำห้องครัวรั่ว', detail: 'น้ำหยดตลอดเวลา ปิดไม่สนิท', location: 'in_unit', status: 'open', created_at: '2026-07-11T01:00:00Z' },
    { id: 'tk_2', relationship_id: 'rel_wichai_708', contractor_id: 'con_ac', title: 'แอร์ไม่เย็น', detail: 'แอร์ห้องนอนเปิดแล้วไม่เย็น', location: 'in_unit', status: 'assigned', scheduled_at: '2026-07-13T04:00:00Z', assigned_by: 'prof_nid', created_at: '2026-07-09T06:00:00Z' },
    { id: 'tk_3', relationship_id: 'rel_ploy_302', contractor_id: 'con_gen', title: 'ลูกบิดประตูหลวม', detail: 'ประตูหน้าห้อง ลูกบิดหลวม', location: 'in_unit', status: 'done', amount: 35000, paid_by: 'resident', assigned_by: 'prof_nid', created_at: '2026-07-04T06:00:00Z' }
  ]

  const announcements: Announcement[] = [
    { id: 'ann_1', project_id: P, title: 'ปิดน้ำชั่วคราว 12 ก.ค.', body: 'นิติฯ จะปิดน้ำประปาเพื่อล้างถังเก็บน้ำ วันที่ 12 ก.ค. เวลา 10:00–14:00 น. ขออภัยในความไม่สะดวก', pinned: true, published_at: '2026-07-10T02:00:00Z', created_by: 'prof_anan' },
    { id: 'ann_2', project_id: P, title: 'กำหนดชำระค่าส่วนกลาง', body: 'ค่าส่วนกลางเดือน ก.ค. ครบกำหนดชำระวันที่ 5 ก.ค. 2569 ท่านสามารถชำระผ่านแอปได้เลย', pinned: false, published_at: '2026-07-01T02:00:00Z', created_by: 'prof_anan' }
  ]

  return { projects: [project], profiles, addresses, relationships, staffRoles, parcels, bills, payments, contractors, tickets, announcements, invites: [], notifications: [] }
}

// Persist a single instance across HMR reloads in dev.
const g = globalThis as unknown as { __rueanDB?: DB }
export const db: DB = g.__rueanDB ?? (g.__rueanDB = seed())

// ---------------------------------------------------------------------------
// Query helpers
// ---------------------------------------------------------------------------
export const project = () => db.projects[0]
export const findProfile = (id: string) => db.profiles.find(p => p.id === id)
export const findAddress = (id: string) => db.addresses.find(a => a.id === id)
export const findBill = (id: string) => db.bills.find(b => b.id === id)
export const findTicket = (id: string) => db.tickets.find(t => t.id === id)
export const findRelationship = (id: string) => db.relationships.find(r => r.id === id)

export const unitLabel = (a?: Address) =>
  a ? `${a.building ? a.building + ' · ' : ''}ห้อง ${a.room_number}` : '—'

/** Active address_ids a profile may access (their active relationships). */
export const activeAddressIds = (profileId: string) =>
  db.relationships.filter(r => r.profile_id === profileId && r.status === 'active').map(r => r.address_id)

/** Active member profiles of an address (for notifications). */
export const unitMembers = (addressId: string) =>
  db.relationships.filter(r => r.address_id === addressId && r.status === 'active')
    .map(r => findProfile(r.profile_id)).filter(Boolean) as Profile[]

export const isStaff = (profileId: string) =>
  db.staffRoles.find(s => s.profile_id === profileId && s.active)

export const recomputeContractorRating = (contractorId: string) => {
  const rated = db.tickets.filter(t => t.contractor_id === contractorId && typeof t.rating === 'number')
  const c = db.contractors.find(x => x.id === contractorId)
  if (c && rated.length) {
    c.rating_avg = Math.round((rated.reduce((s, t) => s + (t.rating || 0), 0) / rated.length) * 100) / 100
  }
}

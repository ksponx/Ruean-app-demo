// Formatting + status metadata helpers (auto-imported).

export const baht = (satang: number) => '฿' + Math.round(satang / 100).toLocaleString('en-US')
export const bahtFull = (satang: number) =>
  (satang / 100).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' บาท'

export const shortDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }) : '—'
export const dateTime = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'

type Meta = { label: string; cls: string }

export const billStatus = (s: string): Meta => (({
  unpaid: { label: 'ยังไม่ชำระ', cls: 'p-gray' },
  under_review: { label: 'รอตรวจสอบ', cls: 'p-amber' },
  paid: { label: 'ชำระแล้ว', cls: 'p-green' },
  overdue: { label: 'เกินกำหนด', cls: 'p-red' },
  void: { label: 'ยกเลิก', cls: 'p-gray' }
} as Record<string, Meta>)[s] || { label: s, cls: 'p-gray' })

export const parcelStatus = (s: string): Meta => (({
  pending: { label: 'รอรับ', cls: 'p-amber' },
  received: { label: 'รับแล้ว', cls: 'p-green' }
} as Record<string, Meta>)[s] || { label: s, cls: 'p-gray' })

export const ticketStatus = (s: string): Meta => (({
  open: { label: 'รอรับเรื่อง', cls: 'p-amber' },
  assigned: { label: 'มอบหมายช่างแล้ว', cls: 'p-blue' },
  in_progress: { label: 'กำลังซ่อม', cls: 'p-blue' },
  done: { label: 'ซ่อมเสร็จ', cls: 'p-green' },
  closed: { label: 'ปิดงาน', cls: 'p-gray' },
  cancelled: { label: 'ยกเลิก', cls: 'p-gray' }
} as Record<string, Meta>)[s] || { label: s, cls: 'p-gray' })

export const relStatus = (s: string): Meta => (({
  pending: { label: 'รออนุมัติ', cls: 'p-amber' },
  active: { label: 'ใช้งาน', cls: 'p-green' },
  rejected: { label: 'ปฏิเสธ', cls: 'p-red' },
  ended: { label: 'สิ้นสุด', cls: 'p-gray' }
} as Record<string, Meta>)[s] || { label: s, cls: 'p-gray' })

export const roleLabel = (r: string) => (({ owner: 'เจ้าของห้อง', tenant: 'ผู้เช่า', member: 'สมาชิก' } as Record<string, string>)[r] || r)
export const contractorTypeLabel = (t: string) => (({ plumbing: 'ประปา', electrical: 'ไฟฟ้า', aircon: 'แอร์', general: 'ทั่วไป' } as Record<string, string>)[t] || t)

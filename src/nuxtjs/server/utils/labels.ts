import type { BillType } from '~/types/domain'

const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']

/** '2026-07-01' → 'ก.ค. 2569' (Buddhist year). */
export function thaiMonthLabel (isoDate: string): string {
  const d = new Date(isoDate)
  return `${TH_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear() + 543}`
}

export function billTypeLabel (type: BillType): string {
  return ({ common_fee: 'ค่าส่วนกลาง', water: 'ค่าน้ำ', electricity: 'ค่าไฟ', other: 'ค่าบริการ' } as const)[type] || 'ค่าบริการ'
}

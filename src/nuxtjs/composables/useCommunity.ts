// Mock community data. In a real build this comes from your backend API,
// scoped to the resident's community_id.

export interface Post {
  id: number
  type: 'ann' | 'post'
  urgent?: boolean
  who: string
  initials: string
  color: number
  meta: string
  text: string
  likes: number
  comments: number
  image?: string
}

export interface Service {
  icon: string
  bg: string
  title: string
  desc: string
  fee: string
}

export interface Product {
  emoji: string
  bg: string
  name: string
  seller: string
  price: string
}

export interface Candidate {
  id: number
  name: string
  sub: string
  pct: number
}

const AVATAR_COLORS = ['#1f8a70', '#e8a13a', '#4c7ef3', '#d65745', '#8b5cf6', '#0ea5a3']

export const useCommunity = () => {
  const info = {
    name: 'Baan Suan Ruean',
    location: 'Nonthaburi',
    households: 128
  }

  const posts: Post[] = [
    { id: 1, type: 'ann', urgent: true, who: '🛡️ Management', initials: 'M', color: 0, meta: 'Pinned · 1h ago',
      text: 'น้ำประปาจะหยุดไหลชั่วคราว วันพรุ่งนี้ 09:00–12:00 เพื่อซ่อมท่อหลัก โปรดสำรองน้ำไว้ใช้ครับ', likes: 48, comments: 12 },
    { id: 2, type: 'ann', who: '🛡️ Management', initials: 'M', color: 0, meta: 'Announcement · 5h ago',
      text: 'งานทำบุญหมู่บ้านประจำเดือน เสาร์นี้ 07:00 ที่ศาลากลางหมู่บ้าน ทุกครัวเรือนยินดีต้อนรับ 🙏', likes: 96, comments: 23, image: '🏡' },
    { id: 3, type: 'post', who: 'Khun Somchai · 12/3', initials: 'S', color: 3, meta: '2h ago',
      text: 'มีใครเก็บแมวสีส้มได้ไหมครับ หายแถวโซน C เมื่อเช้า 🐱 ใครพบเห็นรบกวนทักด้วยนะครับ', likes: 31, comments: 8, image: '🐱' },
    { id: 4, type: 'post', who: 'Ruean Bot 🤖', initials: '🤖', color: 5, meta: 'Community bot · 3h ago',
      text: 'สวัสดีตอนเช้าครับเพื่อนบ้าน! วันนี้มีบ้าน 3 หลังจ่ายค่าส่วนกลางแล้ว เหลืออีก 12 หลังในเดือนนี้ แตะปุ่ม Services เพื่อชำระได้เลย ✅', likes: 14, comments: 2 },
    { id: 5, type: 'post', who: 'Khun Malee · 8/1', initials: 'ML', color: 1, meta: 'Yesterday',
      text: 'ขายมะม่วงน้ำดอกไม้สวนตัวเอง หวานมาก 🥭 กิโลละ 60 บาท สนใจสั่งในหน้า Marketplace ได้เลยค่ะ', likes: 67, comments: 19, image: '🥭' }
  ]

  const services: Service[] = [
    { icon: '🔧', bg: '#e6f4ef', title: 'Plumbing', desc: 'Leaks, pipes, water heaters', fee: '+5% fee' },
    { icon: '⚡', bg: '#fff3df', title: 'Electrician', desc: 'Wiring, outlets, lighting', fee: '+5% fee' },
    { icon: '❄️', bg: '#e7f0ff', title: 'AC Cleaning', desc: 'Service & deep-clean units', fee: '+5% fee' },
    { icon: '🌳', bg: '#eaf7ea', title: 'Tree & Garden', desc: 'Trimming, landscaping', fee: '+5% fee' },
    { icon: '🧾', bg: '#fffaf0', title: 'Municipality Bill', desc: 'Common fee · ฿1,500 due Jul 5', fee: '+1% aggr.' },
    { icon: '⚠️', bg: '#fdeeec', title: 'File a Complaint', desc: 'Noise, parking, safety · PDPA', fee: 'Free' }
  ]

  const products: Product[] = [
    { emoji: '🥭', bg: '#fff3df', name: 'Nam Dok Mai mango (1kg)', seller: 'Khun Malee · 8/1', price: '฿60' },
    { emoji: '🍱', bg: '#e6f4ef', name: 'Homemade lunch set', seller: 'Khun Nid · 5/2', price: '฿45' },
    { emoji: '🪑', bg: '#e7f0ff', name: 'Wooden chair, like new', seller: 'Khun Top · 14/9', price: '฿350' },
    { emoji: '🧺', bg: '#eaf7ea', name: 'Laundry pickup service', seller: 'Pim Laundry', price: '฿40/kg' }
  ]

  const candidates: Candidate[] = [
    { id: 1, name: 'Khun Anan Wattana', sub: 'Current chairman · House 1/1', pct: 46 },
    { id: 2, name: 'Khun Suda Phakdee', sub: 'Treasurer · House 22/4', pct: 34 },
    { id: 3, name: 'Khun Wichai Sap', sub: 'New candidate · House 9/3', pct: 20 }
  ]

  const report = {
    month: 'June 2026',
    kpis: [
      { label: 'Common fees collected', value: '฿172,500', delta: '▲ 94% of households', dir: 'up' },
      { label: 'Outstanding', value: '฿18,000', delta: '12 households', dir: 'down' },
      { label: 'Service requests', value: '34', delta: '▲ 6 vs May', dir: 'up' },
      { label: 'Marketplace sales', value: '฿41,200', delta: '▲ 22%', dir: 'up' }
    ],
    feeMonths: [58, 64, 71, 69, 82, 94],
    monthLabels: ['J', 'F', 'M', 'A', 'M', 'J'],
    activity: [
      { label: '📣 Announcements posted', value: '17' },
      { label: '💬 Feed interactions', value: '1,284' },
      { label: '🗳 Active poll turnout', value: '70%' },
      { label: '⚠️ Complaints resolved', value: '9 / 11' }
    ]
  }

  const avatarColor = (i: number) => AVATAR_COLORS[i % AVATAR_COLORS.length]

  return { info, posts, services, products, candidates, report, avatarColor }
}

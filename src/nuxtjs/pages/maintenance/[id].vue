<script setup lang="ts">
const s = useSession()
const { show } = useToast()
const id = useRoute().params.id as string

const t = ref<any>(null)
const rating = ref(0)
const busy = ref(false)

async function load () { t.value = await s.api(`/api/tickets/${id}`); rating.value = t.value.rating || 0 }
onMounted(load)

const steps = computed(() => {
  const order = ['open', 'assigned', 'in_progress', 'done', 'closed']
  const cur = order.indexOf(t.value?.status)
  const labels: Record<string, string> = { open: 'รับเรื่อง', assigned: 'มอบหมายช่าง', in_progress: 'กำลังซ่อม', done: 'ซ่อมเสร็จ', closed: 'ปิดงาน' }
  return order.map((k, i) => ({ key: k, label: labels[k], done: i <= cur }))
})

async function act (fn: () => Promise<any>, msg: string) {
  busy.value = true
  try { await fn(); show(msg); await load() } catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = false }
}
const confirm = () => act(() => s.api(`/api/tickets/${id}/confirm`, { method: 'POST' }), 'ยืนยันงานเสร็จแล้ว ✅')
const cancel = () => act(() => s.api(`/api/tickets/${id}/cancel`, { method: 'POST' }), 'ยกเลิกแล้ว')
const rate = (n: number) => { rating.value = n; act(() => s.api(`/api/tickets/${id}/rate`, { method: 'POST', body: { rating: n } }), 'ขอบคุณสำหรับคะแนน ★') }
</script>

<template>
  <div v-if="t" class="viewfade">
    <button class="btn ghost sm" style="margin-bottom:12px" @click="navigateTo('/maintenance')">‹ กลับ</button>

    <div class="card">
      <div class="spread" style="margin-bottom:8px"><b class="th" style="font-size:16px">{{ t.title }}</b><StatusPill :meta="ticketStatus(t.status)" /></div>
      <p class="th" style="font-size:13.5px;line-height:1.5">{{ t.detail }}</p>
      <div class="t2 th muted" style="margin-top:8px">{{ t.location === 'common_area' ? 'พื้นที่ส่วนกลาง' : 'ในห้อง ' + t.room }} · แจ้งเมื่อ {{ dateTime(t.created_at) }}</div>
    </div>

    <div v-if="t.status !== 'cancelled'" class="card">
      <div class="timeline">
        <div v-for="st in steps" :key="st.key" class="tl" :class="{ done: st.done }">
          <div class="dot" /><div class="grow"><div class="lbl th">{{ st.label }}</div></div>
        </div>
      </div>
    </div>

    <div v-if="t.contractor" class="card">
      <div class="rowline">
        <div class="av sq" style="background:var(--brand-soft)">🔧</div>
        <div class="grow"><div class="t1 th">{{ t.contractor.name }}</div><div class="t2 th">{{ contractorTypeLabel(t.contractor.type) }} · {{ t.contractor.phone }}</div></div>
        <a :href="`tel:${t.contractor.phone}`" class="btn ok sm">โทร</a>
      </div>
      <div v-if="t.scheduled_at" class="t2 th" style="margin-top:9px">📅 นัดหมาย {{ dateTime(t.scheduled_at) }}</div>
    </div>

    <div v-if="t.amount" class="card spread"><span class="th">ค่าบริการ ({{ t.paid_by === 'resident' ? 'ลูกบ้านจ่าย' : 'นิติฯ จ่าย' }})</span><b>{{ baht(t.amount) }}</b></div>

    <!-- actions -->
    <button v-if="t.status === 'open'" class="btn danger block" :disabled="busy" @click="cancel">ยกเลิกการแจ้งซ่อม</button>

    <div v-if="t.status === 'done'" class="card">
      <p class="th" style="font-weight:700;margin-bottom:8px">งานซ่อมเสร็จแล้ว — ยืนยันและให้คะแนน</p>
      <div class="starrow" style="margin-bottom:12px">
        <button v-for="n in 5" :key="n" :class="{ on: n <= rating }" @click="rate(n)">★</button>
      </div>
      <button class="btn pri block" :disabled="busy" @click="confirm">ยืนยันปิดงาน</button>
    </div>

    <div v-if="t.status === 'closed'" class="card center th">
      <p style="font-weight:700;color:var(--brand-dk)">✅ ปิดงานแล้ว</p>
      <div v-if="t.rating" class="starrow" style="justify-content:center;margin-top:8px"><span v-for="n in t.rating" :key="n" class="on">★</span></div>
    </div>
  </div>
</template>

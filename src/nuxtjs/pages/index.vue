<script setup lang="ts">
const s = useSession()
const { profile, activeUnit, activeRels } = s

const bills = ref<any[]>([])
const parcels = ref<any[]>([])
const tickets = ref<any[]>([])
const anns = ref<any[]>([])
const unitId = computed(() => activeUnit.value?.address_id)

async function load () {
  if (!unitId.value) return
  const q = `address_id=${unitId.value}`
  const [b, p, t, a] = await Promise.all([
    s.api(`/api/bills?${q}`), s.api(`/api/parcels?${q}&status=pending`),
    s.api(`/api/tickets?${q}`), s.api('/api/announcements')
  ])
  bills.value = b; parcels.value = p; tickets.value = t; anns.value = a
}
onMounted(load)
watch(unitId, load)

const unpaid = computed(() => bills.value.filter(b => ['unpaid', 'overdue', 'under_review'].includes(b.status)))
const unpaidTotal = computed(() => unpaid.value.reduce((sum, b) => sum + b.amount, 0))
const openTickets = computed(() => tickets.value.filter(t => !['closed', 'cancelled'].includes(t.status)))
const pinned = computed(() => anns.value[0])
const firstName = computed(() => (profile.value?.name || '').split(' ')[0])
</script>

<template>
  <div class="viewfade">
    <div class="hero">
      <span class="chip th">{{ roleLabel(activeUnit?.role || 'member') }}</span>
      <h3 class="th">สวัสดี {{ firstName }} 👋</h3>
      <p class="th">{{ activeUnit?.unit_label }} · Ruean Residence Ratchada</p>
    </div>

    <div v-if="activeRels.length > 1" class="field">
      <select v-model="s.activeUnitId.value" class="select th">
        <option v-for="r in activeRels" :key="r.address_id" :value="r.address_id">{{ r.unit_label }}</option>
      </select>
    </div>

    <div class="kpis" style="margin-bottom:14px">
      <div class="kpi">
        <span class="ic">💳</span>
        <b :style="unpaidTotal ? 'color:var(--danger)' : ''">{{ baht(unpaidTotal) }}</b>
        <small class="th">ค้างชำระ {{ unpaid.length }} รายการ</small>
      </div>
      <div class="kpi">
        <span class="ic">📦</span><b>{{ parcels.length }}</b><small class="th">พัสดุรอรับ</small>
      </div>
    </div>

    <div class="quick" style="margin-bottom:8px">
      <NuxtLink to="/billing"><span class="qi">💳</span><small class="th">ชำระเงิน</small><span v-if="unpaid.length" class="dot">{{ unpaid.length }}</span></NuxtLink>
      <NuxtLink to="/parcels"><span class="qi">📦</span><small class="th">พัสดุ</small><span v-if="parcels.length" class="dot">{{ parcels.length }}</span></NuxtLink>
      <NuxtLink to="/maintenance"><span class="qi">🔧</span><small class="th">แจ้งซ่อม</small><span v-if="openTickets.length" class="dot">{{ openTickets.length }}</span></NuxtLink>
      <NuxtLink to="/profile"><span class="qi">👥</span><small class="th">สมาชิก</small></NuxtLink>
    </div>

    <!-- pinned announcement -->
    <div v-if="pinned" class="card ann" :class="{ pin: pinned.pinned }">
      <div class="spread"><b class="th" style="font-size:14px">📢 {{ pinned.title }}</b><span v-if="pinned.pinned" class="pill p-red th">ปักหมุด</span></div>
      <p class="th muted" style="font-size:12.5px;margin-top:6px;line-height:1.5">{{ pinned.body }}</p>
    </div>

    <!-- unpaid bills -->
    <template v-if="unpaid.length">
      <div class="sectitle th">บิลค้างชำระ</div>
      <NuxtLink v-for="b in unpaid" :key="b.id" :to="`/billing/${b.id}`" class="card tap" style="display:block">
        <div class="spread">
          <div class="grow"><div class="t1 th">{{ b.name }}</div><div class="t2 th">กำหนด {{ shortDate(b.due_date) }}</div></div>
          <div style="text-align:right"><div class="money" style="font-size:18px">{{ baht(b.amount) }}</div><StatusPill :meta="billStatus(b.status)" /></div>
        </div>
      </NuxtLink>
    </template>

    <!-- pending parcels -->
    <template v-if="parcels.length">
      <div class="sectitle th">พัสดุรอรับ</div>
      <div v-for="p in parcels" :key="p.id" class="card">
        <div class="rowline">
          <div class="av sq" style="background:var(--amber-soft);color:#a9711b">📦</div>
          <div class="grow"><div class="t1 th">{{ p.carrier || 'พัสดุ' }}</div><div class="t2 th">{{ p.tracking_no || p.note || '—' }} · ถึง {{ shortDate(p.arrived_at) }}</div></div>
          <StatusPill :meta="parcelStatus(p.status)" />
        </div>
      </div>
    </template>

    <div v-if="!unpaid.length && !parcels.length && !openTickets.length" class="empty">
      <span class="e">🏡</span><p class="th">ไม่มีรายการค้าง ทุกอย่างเรียบร้อยดี</p>
    </div>
  </div>
</template>

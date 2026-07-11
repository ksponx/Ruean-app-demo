<script setup lang="ts">
const s = useSession()
const { profile } = s

const pending = ref<any[]>([])
const parcels = ref<any[]>([])
const payments = ref<any[]>([])
const tickets = ref<any[]>([])

onMounted(async () => {
  const [rel, par, pay, tk] = await Promise.all([
    s.api('/api/relationships?status=pending'),
    s.api('/api/parcels?status=pending'),
    s.api('/api/payments?status=submitted'),
    s.api('/api/tickets')
  ])
  pending.value = rel; parcels.value = par; payments.value = pay
  tickets.value = tk.filter((t: any) => ['open', 'assigned', 'in_progress'].includes(t.status))
})
const openTickets = computed(() => tickets.value.filter(t => t.status === 'open'))
</script>

<template>
  <div class="viewfade">
    <div class="hero staff">
      <span class="chip th">{{ s.staffRoles.value[0]?.role === 'admin' ? 'ผู้ดูแลระบบ' : 'เจ้าหน้าที่' }}</span>
      <h3 class="th">สวัสดี {{ (profile?.name || '').split(' ')[0] }}</h3>
      <p class="th">Ruean Residence Ratchada · 4 ยูนิต</p>
    </div>

    <div class="kpis" style="margin-bottom:11px">
      <NuxtLink to="/staff/approvals" class="kpi"><span class="ic">✅</span><b>{{ pending.length }}</b><small class="th">รออนุมัติ</small></NuxtLink>
      <NuxtLink to="/staff/billing" class="kpi"><span class="ic">🧾</span><b>{{ payments.length }}</b><small class="th">สลิปรอตรวจ</small></NuxtLink>
    </div>
    <div class="kpis" style="margin-bottom:6px">
      <NuxtLink to="/staff/parcels" class="kpi"><span class="ic">📦</span><b>{{ parcels.length }}</b><small class="th">พัสดุรอรับ</small></NuxtLink>
      <NuxtLink to="/staff/tickets" class="kpi"><span class="ic">🔧</span><b>{{ openTickets.length }}</b><small class="th">งานซ่อมใหม่</small></NuxtLink>
    </div>

    <div class="sectitle th">งานวันนี้</div>
    <NuxtLink v-if="pending.length" to="/staff/approvals" class="card tap" style="display:block">
      <div class="rowline"><div class="av sq" style="background:var(--staff-soft)">✅</div>
        <div class="grow"><div class="t1 th">คำขอเข้าห้องรออนุมัติ</div><div class="t2 th">{{ pending[0].profile_name }} · {{ pending[0].unit_label }}</div></div>
        <span class="pill p-amber">{{ pending.length }}</span></div>
    </NuxtLink>
    <NuxtLink v-if="payments.length" to="/staff/billing" class="card tap" style="display:block">
      <div class="rowline"><div class="av sq" style="background:var(--amber-soft)">🧾</div>
        <div class="grow"><div class="t1 th">สลิปการชำระเงินรอตรวจสอบ</div><div class="t2 th">{{ payments[0].payer_name }} · {{ bahtFull(payments[0].amount) }}</div></div>
        <span class="pill p-amber">{{ payments.length }}</span></div>
    </NuxtLink>
    <NuxtLink v-if="openTickets.length" to="/staff/tickets" class="card tap" style="display:block">
      <div class="rowline"><div class="av sq" style="background:var(--brand-soft)">🔧</div>
        <div class="grow"><div class="t1 th">งานซ่อมรอมอบหมายช่าง</div><div class="t2 th">{{ openTickets[0].title }} · {{ openTickets[0].unit_label }}</div></div>
        <span class="pill p-amber">{{ openTickets.length }}</span></div>
    </NuxtLink>

    <div class="sectitle th">จัดการ</div>
    <div class="kpis">
      <NuxtLink to="/staff/contractors" class="card tap center"><div style="font-size:22px">👷</div><div class="th" style="font-weight:700;font-size:13px;margin-top:4px">ช่าง/ผู้รับเหมา</div></NuxtLink>
      <NuxtLink to="/staff/announcements" class="card tap center"><div style="font-size:22px">📢</div><div class="th" style="font-weight:700;font-size:13px;margin-top:4px">ประกาศ</div></NuxtLink>
    </div>

    <button class="btn ghost block" style="margin-top:6px" @click="s.logout()">ออกจากระบบ</button>
  </div>
</template>

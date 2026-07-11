<script setup lang="ts">
const s = useSession()
const parcels = ref<any[]>([])
const unitId = computed(() => s.activeUnit.value?.address_id)

async function load () { if (unitId.value) parcels.value = await s.api(`/api/parcels?address_id=${unitId.value}`) }
onMounted(load)
watch(unitId, load)

const pending = computed(() => parcels.value.filter(p => p.status === 'pending'))
const received = computed(() => parcels.value.filter(p => p.status === 'received'))
</script>

<template>
  <div class="viewfade">
    <div class="sectitle th">พัสดุรอรับ ({{ pending.length }})</div>
    <template v-if="pending.length">
      <div v-for="p in pending" :key="p.id" class="card">
        <div class="rowline">
          <div class="av sq" style="background:var(--amber-soft);color:#a9711b">📦</div>
          <div class="grow">
            <div class="t1 th">{{ p.carrier || 'พัสดุ' }}</div>
            <div class="t2 th">{{ p.tracking_no || p.note || '—' }}</div>
            <div class="t2 th">ถึงเมื่อ {{ dateTime(p.arrived_at) }}</div>
          </div>
          <StatusPill :meta="parcelStatus(p.status)" />
        </div>
        <p class="th muted" style="font-size:12px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line-soft)">
          📍 มารับได้ที่เคาน์เตอร์นิติบุคคล ชั้น G
        </p>
      </div>
    </template>
    <div v-else class="empty"><span class="e">📭</span><p class="th">ไม่มีพัสดุรอรับ</p></div>

    <template v-if="received.length">
      <div class="sectitle th">รับแล้ว</div>
      <div class="card">
        <div v-for="p in received" :key="p.id" class="lrow">
          <div class="av sq sm" style="background:var(--brand-soft);color:var(--brand-dk)">📦</div>
          <div class="grow"><div class="t1 th">{{ p.carrier || 'พัสดุ' }}</div><div class="t2 th">รับโดย {{ p.received_by_name || '—' }} · {{ shortDate(p.received_at) }}</div></div>
          <StatusPill :meta="parcelStatus(p.status)" />
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const s = useSession()
const bills = ref<any[]>([])
const unitId = computed(() => s.activeUnit.value?.address_id)

async function load () { if (unitId.value) bills.value = await s.api(`/api/bills?address_id=${unitId.value}`) }
onMounted(load)
watch(unitId, load)

const outstanding = computed(() => bills.value.filter(b => ['unpaid', 'overdue', 'under_review'].includes(b.status)))
const history = computed(() => bills.value.filter(b => ['paid', 'void'].includes(b.status)))
const total = computed(() => outstanding.value.filter(b => b.status !== 'under_review').reduce((sum, b) => sum + b.amount, 0))
</script>

<template>
  <div class="viewfade">
    <div class="hero">
      <p class="th" style="opacity:.85;font-size:12px">ยอดค้างชำระทั้งหมด</p>
      <div class="money" style="color:#fff;margin-top:2px">{{ baht(total) }}</div>
      <p class="th">{{ s.activeUnit.value?.unit_label }}</p>
    </div>

    <div class="sectitle th">ต้องชำระ</div>
    <template v-if="outstanding.length">
      <NuxtLink v-for="b in outstanding" :key="b.id" :to="`/billing/${b.id}`" class="card tap" style="display:block">
        <div class="spread">
          <div class="grow"><div class="t1 th">{{ b.name }}</div><div class="t2 th">กำหนดชำระ {{ shortDate(b.due_date) }}</div></div>
          <div style="text-align:right"><div class="money" style="font-size:18px">{{ baht(b.amount) }}</div><StatusPill :meta="billStatus(b.status)" /></div>
        </div>
      </NuxtLink>
    </template>
    <div v-else class="empty"><span class="e">✅</span><p class="th">ไม่มีบิลค้างชำระ</p></div>

    <template v-if="history.length">
      <div class="sectitle th">ประวัติการชำระ</div>
      <NuxtLink v-for="b in history" :key="b.id" :to="`/billing/${b.id}`" class="card tap" style="display:block">
        <div class="spread">
          <div class="grow"><div class="t1 th">{{ b.name }}</div><div class="t2 th">{{ b.paid_at ? 'ชำระเมื่อ ' + shortDate(b.paid_at) : shortDate(b.period) }}</div></div>
          <div style="text-align:right"><div style="font-weight:800">{{ baht(b.amount) }}</div><StatusPill :meta="billStatus(b.status)" /></div>
        </div>
      </NuxtLink>
    </template>
  </div>
</template>

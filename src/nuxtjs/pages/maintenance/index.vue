<script setup lang="ts">
const s = useSession()
const { show } = useToast()
const tickets = ref<any[]>([])
const unitId = computed(() => s.activeUnit.value?.address_id)

const sheet = ref(false)
const form = ref({ title: '', detail: '', location: 'in_unit' as 'in_unit' | 'common_area' })
const busy = ref(false)

async function load () { if (unitId.value) tickets.value = await s.api(`/api/tickets?address_id=${unitId.value}`) }
onMounted(load)
watch(unitId, load)

const active = computed(() => tickets.value.filter(t => !['closed', 'cancelled'].includes(t.status)))
const past = computed(() => tickets.value.filter(t => ['closed', 'cancelled'].includes(t.status)))

async function create () {
  if (!form.value.title || !form.value.detail) return show('กรอกหัวข้อและรายละเอียด')
  busy.value = true
  try {
    await s.api('/api/tickets', { method: 'POST', body: { address_id: unitId.value, ...form.value } })
    sheet.value = false
    form.value = { title: '', detail: '', location: 'in_unit' }
    show('แจ้งซ่อมเรียบร้อย ✅')
    await load()
  } catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = false }
}
</script>

<template>
  <div class="viewfade">
    <div class="spread" style="margin:2px 2px 12px">
      <b class="th" style="font-size:16px">แจ้งซ่อม</b>
      <button class="btn pri sm" @click="sheet = true">+ แจ้งซ่อมใหม่</button>
    </div>

    <template v-if="active.length">
      <NuxtLink v-for="t in active" :key="t.id" :to="`/maintenance/${t.id}`" class="card tap" style="display:block">
        <div class="spread" style="margin-bottom:6px"><b class="th" style="font-size:14px">{{ t.title }}</b><StatusPill :meta="ticketStatus(t.status)" /></div>
        <p class="th t2" style="line-height:1.4">{{ t.detail }}</p>
        <div v-if="t.contractor" class="t2 th" style="margin-top:8px">🔧 {{ t.contractor.name }} · {{ t.contractor.phone }}</div>
      </NuxtLink>
    </template>
    <div v-else class="empty"><span class="e">🔧</span><p class="th">ไม่มีงานซ่อมที่กำลังดำเนินการ</p></div>

    <template v-if="past.length">
      <div class="sectitle th">ประวัติ</div>
      <NuxtLink v-for="t in past" :key="t.id" :to="`/maintenance/${t.id}`" class="card tap" style="display:block">
        <div class="spread"><div class="grow"><b class="th" style="font-size:13.5px">{{ t.title }}</b><div v-if="t.rating" class="t2">{{ '★'.repeat(t.rating) }}</div></div><StatusPill :meta="ticketStatus(t.status)" /></div>
      </NuxtLink>
    </template>

    <AppSheet :open="sheet" title="แจ้งซ่อม / ติดต่อแอดมิน" @close="sheet = false">
      <div class="field"><label class="th">หัวข้อ</label><input v-model="form.title" class="input th" placeholder="เช่น ก๊อกน้ำรั่ว"></div>
      <div class="field"><label class="th">รายละเอียด</label><textarea v-model="form.detail" class="textarea th" placeholder="อธิบายอาการ / จุดที่เสีย" /></div>
      <div class="field">
        <label class="th">สถานที่</label>
        <div class="seg">
          <button class="th" :class="{ on: form.location === 'in_unit' }" @click="form.location = 'in_unit'">ในห้อง</button>
          <button class="th" :class="{ on: form.location === 'common_area' }" @click="form.location = 'common_area'">พื้นที่ส่วนกลาง</button>
        </div>
      </div>
      <button class="btn pri block" :disabled="busy" @click="create">ส่งเรื่องแจ้งซ่อม</button>
    </AppSheet>
  </div>
</template>

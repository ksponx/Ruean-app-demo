<script setup lang="ts">
const s = useSession()
const { show } = useToast()

const addresses = ref<any[]>([])
const parcels = ref<any[]>([])
const busy = ref(false)

const intake = ref(false)
const form = ref({ address_id: '', carrier: '', tracking_no: '', note: '' })

const handover = ref<any>(null)
const members = ref<any[]>([])
const receiver = ref('')

async function load () {
  ;[addresses.value, parcels.value] = await Promise.all([s.api('/api/addresses'), s.api('/api/parcels?status=pending')])
}
onMounted(load)

async function logParcel () {
  if (!form.value.address_id) return show('เลือกห้อง')
  busy.value = true
  try {
    await s.api('/api/parcels', { method: 'POST', body: form.value })
    intake.value = false
    form.value = { address_id: '', carrier: '', tracking_no: '', note: '' }
    show('บันทึกพัสดุแล้ว 📦 แจ้งเตือนลูกบ้านทาง LINE')
    await load()
  } catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = false }
}

async function openHandover (p: any) {
  handover.value = p; receiver.value = ''
  members.value = (await s.api(`/api/relationships?address_id=${p.address_id}`)).filter((m: any) => m.status === 'active')
}
async function doHandover () {
  if (!receiver.value) return show('เลือกผู้รับ')
  busy.value = true
  try {
    await s.api(`/api/parcels/${handover.value.id}/receive`, { method: 'POST', body: { received_by: receiver.value } })
    handover.value = null
    show('ส่งมอบพัสดุแล้ว ✅')
    await load()
  } catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = false }
}
</script>

<template>
  <div class="viewfade">
    <div class="spread" style="margin:2px 2px 12px">
      <b class="th" style="font-size:16px">พัสดุ ({{ parcels.length }})</b>
      <button class="btn staff sm" @click="intake = true">+ รับพัสดุเข้า</button>
    </div>

    <template v-if="parcels.length">
      <div v-for="p in parcels" :key="p.id" class="card">
        <div class="rowline" style="margin-bottom:10px">
          <div class="av sq" style="background:var(--amber-soft);color:#a9711b">📦</div>
          <div class="grow"><div class="t1 th">{{ p.unit_label }}</div><div class="t2 th">{{ p.carrier || '—' }} · {{ p.tracking_no || p.note || '' }}</div><div class="t2 th">ถึง {{ dateTime(p.arrived_at) }}</div></div>
        </div>
        <button class="btn ok block" @click="openHandover(p)">ส่งมอบพัสดุ</button>
      </div>
    </template>
    <div v-else class="empty"><span class="e">📭</span><p class="th">ไม่มีพัสดุค้างส่งมอบ</p></div>

    <!-- intake -->
    <AppSheet :open="intake" title="รับพัสดุเข้า" @close="intake = false">
      <div class="field"><label class="th">ห้อง</label>
        <select v-model="form.address_id" class="select th"><option value="" disabled>— เลือกห้อง —</option>
          <option v-for="a in addresses" :key="a.id" :value="a.id">{{ a.unit_label }}</option></select></div>
      <div class="field"><label class="th">ขนส่ง</label><input v-model="form.carrier" class="input th" placeholder="Flash, Kerry, ไปรษณีย์ไทย…"></div>
      <div class="field"><label class="th">เลขพัสดุ (สแกน/พิมพ์)</label><input v-model="form.tracking_no" class="input" placeholder="TH..."></div>
      <div class="field"><label class="th">หมายเหตุ</label><input v-model="form.note" class="input th" placeholder="เช่น กล่องใหญ่"></div>
      <button class="btn staff block" :disabled="busy" @click="logParcel">บันทึก + แจ้งลูกบ้าน</button>
    </AppSheet>

    <!-- handover -->
    <AppSheet :open="!!handover" title="ส่งมอบพัสดุ" @close="handover = null">
      <p class="th muted" style="font-size:13px;margin-bottom:12px">เลือกผู้รับ (สมาชิกในห้อง {{ handover?.unit_label }})</p>
      <button v-for="m in members" :key="m.id" class="persona" :class="{ staff: false }" :style="receiver === m.profile_id ? 'border-color:var(--brand);background:var(--brand-soft)' : ''" @click="receiver = m.profile_id">
        <div class="av sm">{{ (m.profile_name || 'U').charAt(0) }}</div>
        <div class="grow"><div class="nm th">{{ m.profile_name }}</div><div class="rl th">{{ roleLabel(m.role) }}</div></div>
        <span v-if="receiver === m.profile_id">✓</span>
      </button>
      <button class="btn pri block" style="margin-top:8px" :disabled="busy" @click="doHandover">ยืนยันการส่งมอบ</button>
    </AppSheet>
  </div>
</template>

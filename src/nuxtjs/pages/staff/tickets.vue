<script setup lang="ts">
const s = useSession()
const { show } = useToast()

const tickets = ref<any[]>([])
const contractors = ref<any[]>([])
const busy = ref('')

const assignFor = ref<any>(null)
const assignSel = ref('')
const assignWhen = ref('')

const doneFor = ref<any>(null)
const doneForm = ref({ amountBaht: '', paid_by: 'resident' as 'resident' | 'juristic' })

async function load () {
  ;[tickets.value, contractors.value] = await Promise.all([s.api('/api/tickets'), s.api('/api/contractors')])
}
onMounted(load)

const active = computed(() => tickets.value.filter(t => ['open', 'assigned', 'in_progress'].includes(t.status)))
const past = computed(() => tickets.value.filter(t => ['done', 'closed', 'cancelled'].includes(t.status)))

async function assign () {
  if (!assignSel.value) return show('เลือกช่าง')
  busy.value = 'assign'
  try {
    await s.api(`/api/tickets/${assignFor.value.id}/assign`, { method: 'POST', body: { contractor_id: assignSel.value, scheduled_at: assignWhen.value || undefined } })
    assignFor.value = null; assignSel.value = ''; assignWhen.value = ''
    show('มอบหมายช่างแล้ว 🔧 แจ้งลูกบ้าน'); await load()
  } catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = '' }
}
async function setStatus (t: any, status: string, extra: any = {}) {
  busy.value = t.id
  try { await s.api(`/api/tickets/${t.id}/status`, { method: 'POST', body: { status, ...extra } }); show('อัปเดตสถานะแล้ว'); await load() }
  catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = '' }
}
async function complete () {
  const amount = Math.round(Number(doneForm.value.amountBaht || 0) * 100)
  await setStatus(doneFor.value, 'done', { amount, paid_by: doneForm.value.paid_by })
  doneFor.value = null; doneForm.value = { amountBaht: '', paid_by: 'resident' }
}
</script>

<template>
  <div class="viewfade">
    <div class="sectitle th">งานที่ต้องดำเนินการ ({{ active.length }})</div>
    <template v-if="active.length">
      <div v-for="t in active" :key="t.id" class="card">
        <div class="spread" style="margin-bottom:6px"><b class="th" style="font-size:14px">{{ t.title }}</b><StatusPill :meta="ticketStatus(t.status)" /></div>
        <div class="t2 th">{{ t.unit_label }} · {{ t.reporter_name }} · {{ t.location === 'common_area' ? 'ส่วนกลาง' : 'ในห้อง' }}</div>
        <p class="th" style="font-size:13px;margin-top:6px;line-height:1.4">{{ t.detail }}</p>
        <div v-if="t.contractor" class="t2 th" style="margin-top:7px">🔧 {{ t.contractor.name }} · {{ t.contractor.phone }}</div>

        <div style="margin-top:11px">
          <button v-if="t.status === 'open'" class="btn staff block" @click="assignFor = t">มอบหมายช่าง</button>
          <button v-else-if="t.status === 'assigned'" class="btn ok block" :disabled="busy === t.id" @click="setStatus(t, 'in_progress')">เริ่มงานซ่อม</button>
          <button v-else-if="t.status === 'in_progress'" class="btn pri block" @click="doneFor = t">บันทึกงานเสร็จ</button>
        </div>
      </div>
    </template>
    <div v-else class="empty"><span class="e">🔧</span><p class="th">ไม่มีงานค้าง</p></div>

    <template v-if="past.length">
      <div class="sectitle th">ประวัติงานซ่อม</div>
      <div class="card">
        <div v-for="t in past" :key="t.id" class="lrow">
          <div class="grow"><div class="t1 th">{{ t.title }}</div><div class="t2 th">{{ t.unit_label }} <template v-if="t.rating">· {{ '★'.repeat(t.rating) }}</template></div></div>
          <StatusPill :meta="ticketStatus(t.status)" />
        </div>
      </div>
    </template>

    <!-- assign sheet -->
    <AppSheet :open="!!assignFor" title="มอบหมายช่าง" @close="assignFor = null">
      <button v-for="c in contractors" :key="c.id" class="persona" :style="assignSel === c.id ? 'border-color:var(--brand);background:var(--brand-soft)' : ''" @click="assignSel = c.id">
        <div class="av sm" style="background:var(--staff)">🔧</div>
        <div class="grow"><div class="nm th">{{ c.name }}</div><div class="rl th">{{ contractorTypeLabel(c.type) }} · {{ c.phone }} · ★ {{ c.rating_avg || '-' }}</div></div>
        <span v-if="assignSel === c.id">✓</span>
      </button>
      <div class="field" style="margin-top:10px"><label class="th">นัดหมาย (ถ้ามี)</label><input v-model="assignWhen" type="datetime-local" class="input"></div>
      <button class="btn staff block" :disabled="busy === 'assign'" @click="assign">มอบหมาย + แจ้งลูกบ้าน</button>
    </AppSheet>

    <!-- done sheet -->
    <AppSheet :open="!!doneFor" title="บันทึกงานเสร็จ" @close="doneFor = null">
      <div class="field"><label class="th">ค่าบริการ (บาท)</label><input v-model="doneForm.amountBaht" type="number" inputmode="decimal" class="input" placeholder="0"></div>
      <div class="field"><label class="th">ผู้รับผิดชอบค่าใช้จ่าย</label>
        <div class="seg">
          <button class="th" :class="{ on: doneForm.paid_by === 'resident' }" @click="doneForm.paid_by = 'resident'">ลูกบ้านจ่าย</button>
          <button class="th" :class="{ on: doneForm.paid_by === 'juristic' }" @click="doneForm.paid_by = 'juristic'">นิติฯ จ่าย</button>
        </div>
      </div>
      <p class="note th" style="text-align:left">หากลูกบ้านจ่าย ระบบจะออกบิลค่าซ่อมให้อัตโนมัติ</p>
      <button class="btn pri block" @click="complete">บันทึกงานเสร็จ</button>
    </AppSheet>
  </div>
</template>

<script setup lang="ts">
const s = useSession()
const { show } = useToast()

const tab = ref<'verify' | 'issue'>('verify')
const queue = ref<any[]>([])
const slip = ref<any>(null)
const busy = ref('')

const issueForm = ref({ period: '2026-08-01', due_date: '2026-08-05' })

async function loadQueue () { queue.value = await s.api('/api/payments?status=submitted') }
onMounted(loadQueue)

async function verify (id: string) {
  busy.value = id
  try { await s.api(`/api/payments/${id}/verify`, { method: 'POST' }); slip.value = null; show('ยืนยันการชำระแล้ว ✅'); await loadQueue() }
  catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = '' }
}
async function reject (id: string) {
  busy.value = id
  try { await s.api(`/api/payments/${id}/reject`, { method: 'POST', body: { reason: 'ยอดเงินไม่ตรง' } }); slip.value = null; show('ปฏิเสธสลิปแล้ว'); await loadQueue() }
  catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = '' }
}
async function runBatch () {
  busy.value = 'batch'
  try {
    const r = await s.api('/api/bills', { method: 'POST', body: { batch: true, type: 'common_fee', period: issueForm.value.period, due_date: issueForm.value.due_date } })
    show(`ออกบิลค่าส่วนกลาง ${r.created} ห้องแล้ว 💳`)
  } catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = '' }
}
</script>

<template>
  <div class="viewfade">
    <div class="seg" style="margin-bottom:14px">
      <button class="th" :class="{ on: tab === 'verify' }" @click="tab = 'verify'">ตรวจสลิป ({{ queue.length }})</button>
      <button class="th" :class="{ on: tab === 'issue' }" @click="tab = 'issue'">ออกบิล</button>
    </div>

    <template v-if="tab === 'verify'">
      <template v-if="queue.length">
        <div v-for="p in queue" :key="p.id" class="card">
          <div class="rowline" style="margin-bottom:11px">
            <div class="av sq" style="background:var(--amber-soft);color:#a9711b">🧾</div>
            <div class="grow"><div class="t1 th">{{ p.bill?.name }}</div><div class="t2 th">{{ p.payer_name }} · ห้อง {{ p.bill?.room }}</div><div class="t2 th">แจ้งเมื่อ {{ dateTime(p.created_at) }}</div></div>
            <div style="text-align:right"><b>{{ baht(p.amount) }}</b></div>
          </div>
          <button v-if="p.slip_url" class="btn ghost sm block" style="margin-bottom:9px" @click="slip = p">ดูสลิป</button>
          <div class="btnrow">
            <button class="btn danger" :disabled="busy === p.id" @click="reject(p.id)">ปฏิเสธ</button>
            <button class="btn pri" :disabled="busy === p.id" @click="verify(p.id)">ยืนยันชำระ</button>
          </div>
        </div>
      </template>
      <div v-else class="empty"><span class="e">🧾</span><p class="th">ไม่มีสลิปรอตรวจสอบ</p></div>
    </template>

    <template v-else>
      <div class="card">
        <p class="th" style="font-weight:700;margin-bottom:4px">ออกบิลค่าส่วนกลาง (รายเดือน)</p>
        <p class="th muted" style="font-size:12px;margin-bottom:12px">คำนวณจากพื้นที่ห้อง × เรตต่อ ตร.ม. ให้ทุกห้องอัตโนมัติ</p>
        <div class="field"><label class="th">รอบบิล (วันแรกของเดือน)</label><input v-model="issueForm.period" type="date" class="input"></div>
        <div class="field"><label class="th">กำหนดชำระ</label><input v-model="issueForm.due_date" type="date" class="input"></div>
        <button class="btn staff block" :disabled="busy === 'batch'" @click="runBatch">ออกบิลให้ทุกห้อง</button>
      </div>
    </template>

    <AppSheet :open="!!slip" title="สลิปการชำระเงิน" @close="slip = null">
      <img v-if="slip?.slip_url" :src="slip.slip_url" style="width:100%;border-radius:12px" alt="slip">
      <div class="spread" style="margin-top:12px"><span class="th">ยอดที่แจ้ง</span><b>{{ bahtFull(slip?.amount || 0) }}</b></div>
      <div class="btnrow" style="margin-top:14px">
        <button class="btn danger" @click="reject(slip.id)">ปฏิเสธ</button>
        <button class="btn pri" @click="verify(slip.id)">ยืนยันชำระ</button>
      </div>
    </AppSheet>
  </div>
</template>

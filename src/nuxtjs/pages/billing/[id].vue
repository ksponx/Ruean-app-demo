<script setup lang="ts">
const s = useSession()
const { show } = useToast()
const route = useRoute()
const id = route.params.id as string

const bill = ref<any>(null)
const method = ref<'promptpay_qr' | 'bank_slip' | ''>('')
const qr = ref<any>(null)
const busy = ref(false)

async function load () { bill.value = await s.api(`/api/bills/${id}`) }
onMounted(load)

const payable = computed(() => bill.value && ['unpaid', 'overdue'].includes(bill.value.status))

async function choosePromptPay () {
  method.value = 'promptpay_qr'
  if (!qr.value) qr.value = await s.api(`/api/bills/${id}/promptpay-qr`)
}
async function submit (m: 'promptpay_qr' | 'bank_slip') {
  busy.value = true
  try {
    const up = await s.api('/api/uploads', { method: 'POST', body: { kind: 'slip' } })
    const res = await s.api(`/api/bills/${id}/payments`, { method: 'POST', body: { method: m, slip_url: up.url, amount: bill.value.amount } })
    bill.value = { ...res.bill, payments: [res.payment, ...(bill.value.payments || [])] }
    method.value = ''
    show('แจ้งชำระเงินแล้ว รอนิติบุคคลตรวจสอบ ✅')
  } catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = false }
}
</script>

<template>
  <div v-if="bill" class="viewfade">
    <button class="btn ghost sm" style="margin-bottom:12px" @click="navigateTo('/billing')">‹ กลับ</button>

    <div class="card center">
      <StatusPill :meta="billStatus(bill.status)" />
      <div class="money" style="margin:10px 0 2px">{{ baht(bill.amount) }}</div>
      <div class="th" style="font-weight:700">{{ bill.name }}</div>
      <div class="t2 th muted" style="margin-top:4px">ห้อง {{ bill.room }} · กำหนดชำระ {{ shortDate(bill.due_date) }}</div>
    </div>

    <!-- under review -->
    <div v-if="bill.status === 'under_review'" class="card th" style="text-align:center">
      <p class="th">⏳ ส่งหลักฐานการชำระแล้ว กำลังรอนิติบุคคลตรวจสอบ</p>
    </div>

    <!-- paid -->
    <div v-else-if="bill.status === 'paid'" class="card th" style="text-align:center;background:var(--brand-soft);border-color:transparent">
      <p style="font-weight:700;color:var(--brand-dk)">✅ ชำระเงินเรียบร้อยแล้ว</p>
      <p class="t2" style="margin-top:4px">{{ dateTime(bill.paid_at) }}</p>
    </div>

    <!-- pay -->
    <template v-else-if="payable">
      <div class="sectitle th">เลือกวิธีชำระเงิน</div>
      <div class="btnrow" style="margin-bottom:13px">
        <button class="btn" :class="{ pri: method === 'promptpay_qr' }" @click="choosePromptPay">🔵 PromptPay</button>
        <button class="btn" :class="{ pri: method === 'bank_slip' }" @click="method = 'bank_slip'">🧾 โอน + สลิป</button>
      </div>

      <div v-if="method === 'promptpay_qr' && qr" class="qrbox" style="margin-bottom:12px">
        <img :src="qr.qr" alt="PromptPay QR">
        <div class="th" style="font-weight:800;margin-top:10px">{{ bahtFull(bill.amount) }}</div>
        <div class="t2 th muted">สแกนด้วยแอปธนาคาร แล้วแนบสลิปเพื่อยืนยัน</div>
        <button class="btn pri block" style="margin-top:12px" :disabled="busy" @click="submit('promptpay_qr')">แนบสลิปและแจ้งชำระ</button>
      </div>

      <div v-if="method === 'bank_slip'" class="card">
        <p class="th muted" style="font-size:12.5px;margin-bottom:11px">โอนเข้าบัญชีนิติบุคคล แล้วอัปโหลดสลิป (โหมดสาธิตจะใช้รูปตัวอย่าง)</p>
        <button class="btn pri block" :disabled="busy" @click="submit('bank_slip')">📎 อัปโหลดสลิปและแจ้งชำระ</button>
      </div>
    </template>

    <!-- payment history -->
    <template v-if="bill.payments?.length">
      <div class="sectitle th">ประวัติการแจ้งชำระ</div>
      <div class="card">
        <div v-for="p in bill.payments" :key="p.id" class="lrow">
          <div class="grow"><div class="t1 th">{{ bahtFull(p.amount) }}</div><div class="t2 th">{{ p.method === 'promptpay_qr' ? 'PromptPay' : p.method === 'bank_slip' ? 'โอน+สลิป' : 'เงินสด' }} · {{ dateTime(p.created_at) }}</div>
            <div v-if="p.reject_reason" class="t2 th" style="color:var(--danger)">เหตุผล: {{ p.reject_reason }}</div>
          </div>
          <span class="pill th" :class="p.status === 'verified' ? 'p-green' : p.status === 'rejected' ? 'p-red' : 'p-amber'">
            {{ p.status === 'verified' ? 'ยืนยันแล้ว' : p.status === 'rejected' ? 'ไม่ผ่าน' : 'รอตรวจสอบ' }}
          </span>
        </div>
      </div>
    </template>
  </div>
</template>

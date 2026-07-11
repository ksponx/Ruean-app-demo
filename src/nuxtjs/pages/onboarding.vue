<script setup lang="ts">
definePageMeta({ layout: false })
const s = useSession()
const { show } = useToast()

const addresses = ref<any[]>([])
const mode = ref<'claim' | 'code'>('claim')
const selected = ref('')
const role = ref<'owner' | 'tenant' | 'member'>('owner')
const code = ref('')
const busy = ref(false)

onMounted(async () => { try { addresses.value = await s.api('/api/addresses') } catch { /* not fatal */ } })

async function claim () {
  if (!selected.value) return show('กรุณาเลือกห้อง')
  busy.value = true
  try {
    const r = await s.api('/api/relationships', { method: 'POST', body: { address_id: selected.value, role: role.value } })
    s.applyMe(r)
    show('ส่งคำขอแล้ว รอนิติบุคคลอนุมัติ')
  } catch (e: any) { show(e?.data?.statusMessage || 'ส่งคำขอไม่สำเร็จ') } finally { busy.value = false }
}
async function redeem () {
  if (!code.value.trim()) return show('กรอกรหัสเชิญ')
  busy.value = true
  try {
    const r = await s.api('/api/relationships', { method: 'POST', body: { invite_code: code.value.trim().toUpperCase() } })
    s.applyMe(r)
    show('เข้าร่วมห้องสำเร็จ 🎉')
    navigateTo('/')
  } catch (e: any) { show(e?.data?.statusMessage || 'รหัสไม่ถูกต้องหรือหมดอายุ') } finally { busy.value = false }
}
</script>

<template>
  <div class="shell">
    <main class="scrollbody" style="padding-top:26px">
      <!-- pending state -->
      <template v-if="s.pendingRel.value">
        <div class="empty">
          <span class="e">⏳</span>
          <h3 style="font-size:17px;font-weight:800;margin-bottom:6px" class="th">รออนุมัติ</h3>
          <p class="th">คำขอเข้าห้อง <b>{{ s.pendingRel.value.unit_label }}</b> ถูกส่งแล้ว<br>นิติบุคคลจะตรวจสอบและอนุมัติเร็ว ๆ นี้ คุณจะได้รับแจ้งเตือนทาง LINE</p>
        </div>
        <button class="btn ghost block" @click="s.logout()">ออกจากระบบ</button>
      </template>

      <template v-else>
        <div style="text-align:center;margin-bottom:18px">
          <div class="biglogo" style="margin:0 auto 12px;background:var(--brand-soft)">
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#166953" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></svg>
          </div>
          <h2 style="font-size:22px;font-weight:800" class="th">ลงทะเบียนห้องพัก</h2>
          <p class="muted th" style="font-size:13px;margin-top:4px">เชื่อมบัญชี LINE ของคุณกับห้องในคอนโด</p>
        </div>

        <div class="seg" style="margin-bottom:16px">
          <button :class="{ on: mode === 'claim' }" class="th" @click="mode = 'claim'">เลือกห้อง</button>
          <button :class="{ on: mode === 'code' }" class="th" @click="mode = 'code'">มีรหัสเชิญ</button>
        </div>

        <template v-if="mode === 'claim'">
          <div class="field">
            <label class="th">ห้องของคุณ</label>
            <select v-model="selected" class="select th">
              <option value="" disabled>— เลือกห้อง —</option>
              <option v-for="a in addresses" :key="a.id" :value="a.id">{{ a.unit_label }} (ตึก {{ a.building }})</option>
            </select>
          </div>
          <div class="field">
            <label class="th">สถานะของคุณ</label>
            <div class="seg">
              <button class="th" :class="{ on: role === 'owner' }" @click="role = 'owner'">เจ้าของห้อง</button>
              <button class="th" :class="{ on: role === 'tenant' }" @click="role = 'tenant'">ผู้เช่า</button>
              <button class="th" :class="{ on: role === 'member' }" @click="role = 'member'">สมาชิก</button>
            </div>
          </div>
          <button class="btn pri block" :disabled="busy" @click="claim">ส่งคำขอเข้าห้อง</button>
          <p class="note th">คำขอจะถูกส่งให้นิติบุคคลตรวจสอบก่อนอนุมัติ</p>
        </template>

        <template v-else>
          <div class="field">
            <label class="th">รหัสเชิญจากเจ้าของห้อง</label>
            <input v-model="code" class="input" placeholder="เช่น 4F9K2A" style="text-transform:uppercase;letter-spacing:2px;font-weight:700">
          </div>
          <button class="btn pri block" :disabled="busy" @click="redeem">เข้าร่วมห้อง</button>
          <p class="note th">รหัสเชิญที่ถูกต้องจะเข้าร่วมได้ทันทีในฐานะสมาชิก</p>
        </template>

        <button class="btn ghost block" style="margin-top:18px" @click="s.logout()">ออกจากระบบ</button>
      </template>
    </main>
  </div>
</template>

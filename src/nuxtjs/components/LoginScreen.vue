<script setup lang="ts">
const { demo, loginDemo, loginLine } = useSession()
const { show } = useToast()
const nuxtApp = useNuxtApp()
const busy = ref('')

const personas = [
  { id: 'prof_ploy', name: 'คุณพลอย (เจ้าของห้อง 25/302)', role: 'ผู้พักอาศัย · owner', staff: false, initial: 'พ' },
  { id: 'prof_beam', name: 'คุณบีม (สมาชิกห้อง 25/302)', role: 'ผู้พักอาศัย · member', staff: false, initial: 'บ' },
  { id: 'prof_wichai', name: 'คุณวิชัย (เจ้าของห้อง 25/708)', role: 'ผู้พักอาศัย · owner', staff: false, initial: 'ว' },
  { id: 'prof_anan', name: 'คุณอนันต์ (นิติบุคคล)', role: 'เจ้าหน้าที่ · admin', staff: true, initial: 'อ' },
  { id: 'prof_nid', name: 'คุณนิด (นิติบุคคล)', role: 'เจ้าหน้าที่ · staff', staff: true, initial: 'น' }
]

async function pick (id: string) {
  busy.value = id
  try { await loginDemo({ demoProfileId: id }) } catch (e: any) { show(e?.data?.statusMessage || 'เข้าสู่ระบบไม่สำเร็จ') } finally { busy.value = '' }
}
async function newResident () {
  busy.value = 'new'
  try { await loginDemo({ demoNew: true }) } catch { show('ไม่สำเร็จ') } finally { busy.value = '' }
}
async function withLine () {
  const liff = nuxtApp.$liff as any
  try {
    if (!liff?.isLoggedIn?.()) return liff?.login?.()
    await loginLine(liff.getIDToken())
  } catch { show('LINE login ไม่สำเร็จ') }
}
</script>

<template>
  <div class="auth">
    <div class="deco" />
    <div class="hero2">
      <div class="biglogo">
        <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" />
        </svg>
      </div>
      <h2>Ruean · เรือน</h2>
      <p class="th">แอปสำหรับลูกบ้านคอนโดฯ ผ่าน LINE — แจ้งซ่อม รับพัสดุ ชำระค่าส่วนกลาง</p>
    </div>

    <div class="sheet">
      <template v-if="demo">
        <h3>เข้าสู่ระบบ (โหมดสาธิต)</h3>
        <p class="sub">เลือกผู้ใช้เพื่อทดลองใช้งาน — ยังไม่ได้ตั้งค่า LIFF ID</p>
        <button v-for="p in personas" :key="p.id" class="persona" :class="{ staff: p.staff }" :disabled="busy === p.id" @click="pick(p.id)">
          <div class="av sm">{{ p.initial }}</div>
          <div class="grow"><div class="nm th">{{ p.name }}</div><div class="rl">{{ p.role }}</div></div>
          <span class="pill" :class="p.staff ? 'p-staff' : 'p-green'">{{ p.staff ? 'นิติฯ' : 'ลูกบ้าน' }}</span>
        </button>
        <button class="persona" :disabled="busy === 'new'" @click="newResident">
          <div class="av sm" style="background:var(--accent)">＋</div>
          <div class="grow"><div class="nm th">ผู้ใช้ใหม่ (ยังไม่มีห้อง)</div><div class="rl">ทดลองการลงทะเบียน</div></div>
        </button>
      </template>

      <template v-else>
        <h3>ยินดีต้อนรับ</h3>
        <p class="sub">เข้าสู่ระบบด้วยบัญชี LINE ของคุณ</p>
        <button class="btn line block" @click="withLine">🟢 เข้าสู่ระบบด้วย LINE</button>
      </template>
      <p class="note">ดำเนินการต่อ = ยอมรับข้อกำหนดและนโยบายความเป็นส่วนตัว (PDPA)</p>
    </div>
  </div>
</template>

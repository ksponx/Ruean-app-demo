<script setup lang="ts">
const s = useSession()
const { profile, activeUnit } = s
const { show } = useToast()

const phone = ref(profile.value?.phone || '')
const members = ref<any[]>([])
const invite = ref<{ code: string; expires_at: string } | null>(null)
const busy = ref(false)
const unitId = computed(() => activeUnit.value?.address_id)
const isOwner = computed(() => activeUnit.value?.role === 'owner')

async function loadMembers () { if (unitId.value) members.value = await s.api(`/api/relationships?address_id=${unitId.value}`) }
onMounted(loadMembers)
watch(unitId, loadMembers)

async function savePhone () {
  busy.value = true
  try { const r = await s.api('/api/me', { method: 'PATCH', body: { phone: phone.value } }); s.applyMe(r); show('บันทึกแล้ว') }
  catch { show('ไม่สำเร็จ') } finally { busy.value = false }
}
async function toggleNotify () {
  const r = await s.api('/api/me', { method: 'PATCH', body: { notify_optout: !profile.value?.notify_optout } })
  s.applyMe(r)
}
async function genInvite () {
  try { invite.value = await s.api(`/api/addresses/${unitId.value}/invites`, { method: 'POST', body: { role: 'member' } }); show('สร้างรหัสเชิญแล้ว') }
  catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') }
}
async function removeMember (relId: string) {
  try { await s.api(`/api/relationships/${relId}`, { method: 'DELETE' }); show('นำสมาชิกออกแล้ว'); await loadMembers() }
  catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') }
}
</script>

<template>
  <div class="viewfade">
    <div class="card center">
      <div class="av" style="width:64px;height:64px;font-size:24px;margin:0 auto 10px">
        <img v-if="profile?.picture_url" :src="profile.picture_url">
        <template v-else>{{ (profile?.name || 'U').charAt(0) }}</template>
      </div>
      <b class="th" style="font-size:17px">{{ profile?.name }}</b>
      <div class="t2 th muted">{{ activeUnit?.unit_label }} · {{ roleLabel(activeUnit?.role || 'member') }}</div>
    </div>

    <div class="sectitle th">โปรไฟล์</div>
    <div class="card">
      <div class="field" style="margin-bottom:9px"><label class="th">เบอร์โทรศัพท์ (สำหรับช่างติดต่อ)</label>
        <input v-model="phone" class="input" inputmode="tel" placeholder="08X-XXX-XXXX"></div>
      <button class="btn ghost sm" :disabled="busy" @click="savePhone">บันทึกเบอร์โทร</button>
      <div class="hr" />
      <div class="spread"><span class="th">🔔 รับการแจ้งเตือนทาง LINE</span>
        <button class="pill th" :class="profile?.notify_optout ? 'p-gray' : 'p-green'" @click="toggleNotify">{{ profile?.notify_optout ? 'ปิด' : 'เปิด' }}</button></div>
    </div>

    <!-- household -->
    <div class="sectitle th">สมาชิกในห้อง</div>
    <div class="card">
      <div v-for="m in members" :key="m.id" class="lrow">
        <div class="av sm">{{ (m.profile_name || 'U').charAt(0) }}</div>
        <div class="grow"><div class="t1 th">{{ m.profile_name }}</div><div class="t2 th">{{ roleLabel(m.role) }}</div></div>
        <StatusPill v-if="m.status !== 'active'" :meta="relStatus(m.status)" />
        <button v-else-if="isOwner && m.role !== 'owner'" class="btn danger sm" @click="removeMember(m.id)">นำออก</button>
      </div>
      <template v-if="isOwner">
        <div class="hr" />
        <button v-if="!invite" class="btn ok block" @click="genInvite">+ สร้างรหัสเชิญสมาชิก</button>
        <div v-else class="center">
          <div class="th muted t2">รหัสเชิญ (ใช้ได้ 7 วัน)</div>
          <div style="font-size:26px;font-weight:800;letter-spacing:3px;margin:4px 0">{{ invite.code }}</div>
          <div class="t2 th muted">ให้สมาชิกกรอกรหัสนี้ตอนลงทะเบียน</div>
        </div>
      </template>
    </div>

    <button v-if="s.canToggleView.value" class="btn staff block" style="margin-bottom:10px" @click="s.viewMode.value = 'staff'; navigateTo('/staff')">
      🛡 เข้าสู่หน้านิติบุคคล
    </button>
    <button class="btn ghost block" @click="s.logout()">ออกจากระบบ</button>
    <p class="note th">Ruean · เข้าสู่ระบบด้วย LINE · ข้อมูลเป็นไปตาม PDPA</p>
  </div>
</template>

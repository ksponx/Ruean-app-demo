<script setup lang="ts">
const s = useSession()
const { show } = useToast()
const pending = ref<any[]>([])
const busy = ref('')

async function load () { pending.value = await s.api('/api/relationships?status=pending') }
onMounted(load)

async function approve (id: string) {
  busy.value = id
  try { await s.api(`/api/relationships/${id}/approve`, { method: 'POST' }); show('อนุมัติแล้ว ✅ ส่งแจ้งเตือนทาง LINE'); await load() }
  catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = '' }
}
async function reject (id: string) {
  busy.value = id
  try { await s.api(`/api/relationships/${id}/reject`, { method: 'POST', body: { reason: 'เอกสารไม่ครบ' } }); show('ปฏิเสธคำขอแล้ว'); await load() }
  catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = '' }
}
</script>

<template>
  <div class="viewfade">
    <div class="sectitle th">คำขอเข้าห้องรออนุมัติ ({{ pending.length }})</div>
    <template v-if="pending.length">
      <div v-for="r in pending" :key="r.id" class="card">
        <div class="rowline" style="margin-bottom:11px">
          <div class="av">{{ (r.profile_name || 'U').charAt(0) }}</div>
          <div class="grow">
            <div class="t1 th">{{ r.profile_name }}</div>
            <div class="t2 th">{{ r.unit_label }} · {{ roleLabel(r.role) }}</div>
            <div class="t2 th">📞 {{ r.profile_phone || '—' }}</div>
          </div>
          <StatusPill :meta="relStatus(r.status)" />
        </div>
        <div class="btnrow">
          <button class="btn danger" :disabled="busy === r.id" @click="reject(r.id)">ปฏิเสธ</button>
          <button class="btn pri" :disabled="busy === r.id" @click="approve(r.id)">อนุมัติ</button>
        </div>
      </div>
    </template>
    <div v-else class="empty"><span class="e">✅</span><p class="th">ไม่มีคำขอรออนุมัติ</p></div>
  </div>
</template>

<script setup lang="ts">
const s = useSession()
const { show } = useToast()
const list = ref<any[]>([])
const isAdmin = computed(() => s.staffRoles.value[0]?.role === 'admin')

const sheet = ref(false)
const form = ref({ name: '', type: 'general', phone: '', detail: '' })
const busy = ref(false)

async function load () { list.value = await s.api('/api/contractors') }
onMounted(load)

async function add () {
  if (!form.value.name || !form.value.phone) return show('กรอกชื่อและเบอร์')
  busy.value = true
  try { await s.api('/api/contractors', { method: 'POST', body: form.value }); sheet.value = false; form.value = { name: '', type: 'general', phone: '', detail: '' }; show('เพิ่มช่างแล้ว'); await load() }
  catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = false }
}
</script>

<template>
  <div class="viewfade">
    <div class="spread" style="margin:2px 2px 12px">
      <b class="th" style="font-size:16px">ช่าง / ผู้รับเหมา</b>
      <button v-if="isAdmin" class="btn staff sm" @click="sheet = true">+ เพิ่มช่าง</button>
    </div>

    <div class="card">
      <div v-for="c in list" :key="c.id" class="lrow">
        <div class="av sq sm" style="background:var(--staff-soft)">🔧</div>
        <div class="grow"><div class="t1 th">{{ c.name }}</div><div class="t2 th">{{ contractorTypeLabel(c.type) }} · {{ c.phone }}</div></div>
        <span class="pill p-gray">★ {{ c.rating_avg || '-' }}</span>
      </div>
    </div>

    <AppSheet :open="sheet" title="เพิ่มช่าง/ผู้รับเหมา" @close="sheet = false">
      <div class="field"><label class="th">ชื่อ</label><input v-model="form.name" class="input th"></div>
      <div class="field"><label class="th">ประเภทงาน</label>
        <div class="seg">
          <button class="th" :class="{ on: form.type === 'plumbing' }" @click="form.type = 'plumbing'">ประปา</button>
          <button class="th" :class="{ on: form.type === 'electrical' }" @click="form.type = 'electrical'">ไฟฟ้า</button>
          <button class="th" :class="{ on: form.type === 'aircon' }" @click="form.type = 'aircon'">แอร์</button>
          <button class="th" :class="{ on: form.type === 'general' }" @click="form.type = 'general'">ทั่วไป</button>
        </div>
      </div>
      <div class="field"><label class="th">เบอร์โทร</label><input v-model="form.phone" class="input" inputmode="tel"></div>
      <button class="btn staff block" :disabled="busy" @click="add">เพิ่มช่าง</button>
    </AppSheet>
  </div>
</template>

<script setup lang="ts">
const s = useSession()
const { show } = useToast()
const list = ref<any[]>([])

const sheet = ref(false)
const form = ref({ title: '', body: '', pinned: false })
const busy = ref(false)

async function load () { list.value = await s.api('/api/announcements') }
onMounted(load)

async function publish () {
  if (!form.value.title || !form.value.body) return show('กรอกหัวข้อและเนื้อหา')
  busy.value = true
  try { await s.api('/api/announcements', { method: 'POST', body: form.value }); sheet.value = false; form.value = { title: '', body: '', pinned: false }; show('เผยแพร่ประกาศแล้ว 📢 แจ้งลูกบ้านทุกห้อง'); await load() }
  catch (e: any) { show(e?.data?.statusMessage || 'ไม่สำเร็จ') } finally { busy.value = false }
}
</script>

<template>
  <div class="viewfade">
    <div class="spread" style="margin:2px 2px 12px">
      <b class="th" style="font-size:16px">ประกาศ</b>
      <button class="btn staff sm" @click="sheet = true">+ ประกาศใหม่</button>
    </div>

    <div v-for="a in list" :key="a.id" class="card ann" :class="{ pin: a.pinned }">
      <div class="spread"><b class="th" style="font-size:14px">{{ a.title }}</b><span v-if="a.pinned" class="pill p-red th">ปักหมุด</span></div>
      <p class="th muted" style="font-size:12.5px;margin-top:6px;line-height:1.5">{{ a.body }}</p>
      <div class="t2 th faint" style="margin-top:8px">{{ dateTime(a.published_at) }}</div>
    </div>

    <AppSheet :open="sheet" title="ประกาศใหม่" @close="sheet = false">
      <div class="field"><label class="th">หัวข้อ</label><input v-model="form.title" class="input th"></div>
      <div class="field"><label class="th">เนื้อหา</label><textarea v-model="form.body" class="textarea th" /></div>
      <div class="spread" style="margin-bottom:14px"><span class="th">📌 ปักหมุดไว้บนสุด</span>
        <button class="pill th" :class="form.pinned ? 'p-green' : 'p-gray'" @click="form.pinned = !form.pinned">{{ form.pinned ? 'เปิด' : 'ปิด' }}</button></div>
      <button class="btn staff block" :disabled="busy" @click="publish">เผยแพร่ + แจ้งทุกห้อง</button>
    </AppSheet>
  </div>
</template>

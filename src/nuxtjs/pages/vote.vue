<script setup lang="ts">
const { candidates } = useCommunity()
const { show } = useToast()

const selected = ref<number>(candidates[0].id)
const voted = ref(false)

const castVote = () => {
  voted.value = true
  show('Vote cast & verified ✅')
}
</script>

<template>
  <div class="viewfade">
    <div class="card" style="background:linear-gradient(120deg,#1f8a70,#166953);color:#fff;border:none">
      <div class="spread">
        <span class="pill" style="background:rgba(255,255,255,.2);color:#fff">🗳 Live election</span>
        <span style="font-size:11px;font-weight:700">Ends in 3 days</span>
      </div>
      <h3 style="margin-top:10px;font-size:17px">2026 Community Committee Chairman</h3>
      <p style="font-size:12px;color:#cdeee2;margin-top:4px">
        One verified vote per household · results are anonymous & PDPA-compliant.
      </p>
    </div>

    <div class="sectitle">Candidates · 89 of 128 households voted</div>

    <button
      v-for="c in candidates"
      :key="c.id"
      class="vopt"
      :class="{ sel: selected === c.id }"
      @click="selected = c.id"
    >
      <div class="spread">
        <div>
          <div class="nm">{{ c.name }}</div>
          <div class="muted" style="font-size:11.5px">{{ c.sub }}</div>
        </div>
        <b style="color:#166953">{{ c.pct }}%</b>
      </div>
      <div class="vbar"><i :style="{ width: c.pct + '%' }" /></div>
    </button>

    <button class="btn" :disabled="voted" :style="voted ? 'opacity:.6' : ''" @click="castVote">
      {{ voted ? 'Vote submitted ✅' : 'Cast my vote' }}
    </button>
    <p class="note">Your identity is verified by household but never shown with your choice.</p>
  </div>
</template>

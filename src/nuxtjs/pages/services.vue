<script setup lang="ts">
const { services, products } = useCommunity()
const { show } = useToast()
</script>

<template>
  <div class="viewfade">
    <div class="sectitle">🛒 Marketplace · <span style="color:var(--brand)">no platform fee</span></div>
    <div class="pgrid">
      <div v-for="p in products" :key="p.name" class="prod">
        <div class="ph" :style="{ background: p.bg }">{{ p.emoji }}</div>
        <div class="pb">
          <h5>{{ p.name }}</h5>
          <div class="seller th">{{ p.seller }}</div>
          <div class="pr">{{ p.price }} <small>· no fee</small></div>
        </div>
      </div>
    </div>

    <div class="sectitle" style="margin-top:18px">🔧 Home services & payments</div>
    <button
      v-for="s in services"
      :key="s.title"
      class="svc"
      @click="show(`Opening ${s.title}…`)"
    >
      <div class="si" :style="{ background: s.bg }">{{ s.icon }}</div>
      <div>
        <h4>{{ s.title }}</h4>
        <p>{{ s.desc }}</p>
      </div>
      <div class="fee">{{ s.fee }}</div>
    </button>

    <p class="note">
      Marketplace is free for neighbors. Home services add 5%;
      municipality payments use a 1% aggregator fee.
    </p>
  </div>
</template>

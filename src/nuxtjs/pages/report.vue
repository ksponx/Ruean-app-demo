<script setup lang="ts">
const { report } = useCommunity()
const { sendToChat } = useLine()

const maxFee = Math.max(...report.feeMonths)
</script>

<template>
  <div class="viewfade">
    <div class="sectitle">📊 Monthly summary · {{ report.month }}</div>

    <div class="kpi">
      <div v-for="k in report.kpis" :key="k.label" class="k">
        <small>{{ k.label }}</small>
        <b>{{ k.value }}</b>
        <span class="delta" :class="k.dir">{{ k.delta }}</span>
      </div>
    </div>

    <div class="card">
      <div class="spread">
        <b style="font-size:13.5px">Fee collection · last 6 months</b>
        <span class="pill">฿</span>
      </div>
      <div class="bars">
        <div v-for="(h, i) in report.feeMonths" :key="i" class="bcol">
          <i :style="{ height: (h / maxFee * 100) + '%' }" />
          <small>{{ report.monthLabels[i] }}</small>
        </div>
      </div>
    </div>

    <div class="card">
      <b style="font-size:13.5px">Top community activity</b>
      <div style="margin-top:11px;display:flex;flex-direction:column;gap:9px;font-size:13px">
        <div v-for="a in report.activity" :key="a.label" class="spread">
          <span class="th">{{ a.label }}</span>
          <b>{{ a.value }}</b>
        </div>
      </div>
    </div>

    <button class="btn ghost" @click="sendToChat(`Ruean monthly report — ${report.month}: ฿172,500 collected (94% of households).`)">
      Send report to households via LINE 🟢
    </button>
  </div>
</template>

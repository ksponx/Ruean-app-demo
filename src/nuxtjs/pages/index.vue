<script setup lang="ts">
const { info, posts } = useCommunity()
const { profile } = useAuth()
const { share } = useLine()

const firstName = computed(() => profile.value?.displayName ?? 'friend')
</script>

<template>
  <div class="viewfade">
    <section class="welcome">
      <span class="chip">Household Owner</span>
      <h3>Hi, {{ firstName }} 👋</h3>
      <p>{{ info.name }} · {{ info.location }} · {{ info.households }} households</p>
    </section>

    <div class="linebanner">
      <div class="li">🟢</div>
      <div>
        <h4>LINE Connected</h4>
        <p>Announcements broadcast to your LINE too.</p>
      </div>
      <button class="btn sm" style="background:rgba(255,255,255,.22);width:auto" @click="share('Join our Ruean community!')">
        Invite
      </button>
    </div>

    <div class="quick">
      <NuxtLink to="/services"><span class="qi">🛒</span><small>Market</small></NuxtLink>
      <NuxtLink to="/services"><span class="qi">🔧</span><small>Services</small></NuxtLink>
      <NuxtLink to="/services"><span class="qi">🧾</span><small>Pay bill</small></NuxtLink>
      <NuxtLink to="/vote"><span class="qi">🗳</span><small>Vote</small></NuxtLink>
    </div>

    <div class="sectitle">Community feed</div>
    <PostCard v-for="post in posts" :key="post.id" :post="post" />
  </div>
</template>

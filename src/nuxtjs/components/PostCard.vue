<script setup lang="ts">
import type { Post } from '~/composables/useCommunity'

const props = defineProps<{ post: Post }>()
const { avatarColor } = useCommunity()
const { share } = useLine()

const likes = ref(props.post.likes)
const liked = ref(false)

const toggleLike = () => {
  liked.value = !liked.value
  likes.value += liked.value ? 1 : -1
}

const cardClass = computed(() => {
  if (props.post.type !== 'ann') return 'post'
  return `post ann${props.post.urgent ? ' urgent' : ''}`
})
</script>

<template>
  <article :class="cardClass">
    <div class="head">
      <div class="av" :style="{ background: avatarColor(post.color) }">{{ post.initials }}</div>
      <div>
        <div class="who">
          {{ post.who }}
          <span v-if="post.type === 'ann'" class="pill" :class="post.urgent ? 'red' : 'amber'" style="margin-left:6px">
            {{ post.urgent ? 'Urgent' : 'Official' }}
          </span>
        </div>
        <div class="meta">{{ post.meta }}</div>
      </div>
    </div>

    <div class="txt th">{{ post.text }}</div>
    <div v-if="post.image" class="imgph">{{ post.image }}</div>

    <div class="act">
      <button :style="liked ? 'color:var(--brand)' : ''" @click="toggleLike">👍 <b>{{ likes }}</b></button>
      <button>💬 {{ post.comments }}</button>
      <button style="margin-left:auto" @click="share(post.text)">🟢 Share</button>
    </div>
  </article>
</template>

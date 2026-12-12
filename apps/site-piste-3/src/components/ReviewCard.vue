<script setup lang="ts">
import type { Review } from '@saas-blueprint/site-kit/content'
import GoogleMark from '@saas-blueprint/site-kit/components/GoogleMark.vue'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'

defineProps<{ review: Review }>()
</script>

<template>
  <article class="rc">
    <div style="display: flex; justify-content: space-between; align-items: center"><StarRating /><GoogleMark /></div>
    <p>« {{ review.quote }} »</p>
    <div class="rw">
      <span class="av">{{ review.initials }}</span>
      <span><b style="color: #000">{{ review.author }}</b><br /><span class="mu">Avis Google</span></span>
    </div>
  </article>
</template>

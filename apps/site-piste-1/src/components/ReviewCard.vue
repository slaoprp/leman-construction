<script setup lang="ts">
import type { Review } from '@saas-blueprint/site-kit/content'
import GoogleMark from '@saas-blueprint/site-kit/components/GoogleMark.vue'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'

defineProps<{ review: Review }>()
</script>

<template>
  <article class="rc">
    <div class="top"><StarRating /><GoogleMark /></div>
    <p>« {{ review.quote }} »</p>
    <div class="who2">
      <span class="av">{{ review.initials }}</span>
      <span><b>{{ review.author }}</b><br /><small class="mut">Avis Google</small></span>
    </div>
  </article>
</template>

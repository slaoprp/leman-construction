<script setup lang="ts">
import type { Review } from '@saas-blueprint/site-kit/content'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'

defineProps<{ review: Review }>()
</script>

<template>
  <div class="who">
    <span class="av">{{ review.initials }}</span>
    <span>
      <b style="font: 500 17px var(--hd); text-transform: uppercase">{{ review.author }}</b><br />
      <small class="mut">Avis Google <StarRating /></small>
    </span>
  </div>
</template>

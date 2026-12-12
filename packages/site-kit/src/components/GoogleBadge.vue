<script setup lang="ts">
import { company } from '../content'
import GoogleMark from './GoogleMark.vue'
import StarRating from './StarRating.vue'

defineProps<{ tone?: string }>()
</script>

<template>
  <a :class="['gbadge', tone]" :href="company.mapsUrl" target="_blank" rel="noopener">
    <GoogleMark />
    <span><b>{{ company.rating }}</b>/5 <StarRating /></span>
    <small>{{ company.reviewCount }} avis Google</small>
  </a>
</template>

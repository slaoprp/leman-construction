<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'
</script>

<template>
  <a class="sticker" :href="company.mapsUrl" target="_blank" rel="noopener">
    <b>{{ company.rating }}/5</b><StarRating style="color: #000" /><br />{{ company.reviewCount }} avis Google
  </a>
</template>

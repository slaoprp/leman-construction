<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import MarqueeRow from '@saas-blueprint/site-kit/components/MarqueeRow.vue'
import ReviewCard from '../../components/ReviewCard.vue'
</script>

<template>
  <div class="pad" style="overflow: hidden">
    <div class="wrap">
      <div class="sh">
        <div>
          <p class="lbl" data-r>Avis clients</p>
          <h2 data-r style="--d: 0.1s">Ils nous ont confié leur chantier</h2>
        </div>
        <div data-r><GoogleBadge /></div>
      </div>
    </div>
    <MarqueeRow class="mrow" duration="70s" track-style="gap: 18px">
      <ReviewCard v-for="review in company.reviews" :key="review.author" :review="review" />
    </MarqueeRow>
    <div class="wrap" style="margin-top: 30px; text-align: center">
      <a class="lnk" :href="company.mapsUrl" target="_blank" rel="noopener">Voir les {{ company.reviewCount }} avis sur Google ↗</a>
    </div>
  </div>
</template>

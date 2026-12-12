<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import ReviewCard from '../../components/ReviewCard.vue'
</script>

<template>
  <div class="pad" style="background: var(--soft); overflow: hidden">
    <div class="wrap">
      <div class="ctr">
        <span class="pill" data-r style="background: #fff">Avis Google</span>
        <h2 data-r style="--d: 0.1s">{{ company.rating }}/5 sur {{ company.reviewCount }} avis</h2>
        <div data-r style="--d: 0.2s; margin-top: 18px"><GoogleBadge /></div>
      </div>
    </div>
    <div class="mq mrow" style="--mq: 70s">
      <div class="mq-t"><ReviewCard v-for="review in company.reviews" :key="review.author" :review="review" /></div>
      <div class="mq-t" aria-hidden="true"><ReviewCard v-for="review in company.reviews" :key="review.author" :review="review" /></div>
    </div>
  </div>
</template>

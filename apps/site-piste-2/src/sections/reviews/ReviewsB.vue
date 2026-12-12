<script setup lang="ts">
import { company, firstSentence } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import GoogleMark from '@saas-blueprint/site-kit/components/GoogleMark.vue'
import MarqueeRow from '@saas-blueprint/site-kit/components/MarqueeRow.vue'
import ReviewAuthor from '../../components/ReviewAuthor.vue'
</script>

<template>
  <div style="background: var(--y); padding: 16px 0; font: 500 18px var(--hd); text-transform: uppercase">
    <MarqueeRow duration="70s">
      <span v-for="review in company.reviews" :key="review.author" style="white-space: nowrap; margin-right: 46px">★ « {{ firstSentence(review.quote) }} »</span>
    </MarqueeRow>
  </div>
  <div class="pad">
    <div class="wrap">
      <div class="ph2">
        <div>
          <p class="tagl" data-r>Avis clients</p>
          <h2 data-r style="--d: 0.1s">Ils nous recommandent</h2>
        </div>
        <div data-r><GoogleBadge tone="y" /></div>
      </div>
      <div class="g3">
        <article v-for="(review, index) in company.reviews.slice(0, 3)" :key="review.author" class="rcard" data-r :style="delay(index * 0.1)">
          <GoogleMark />
          <p>« {{ review.quote }} »</p>
          <ReviewAuthor :review="review" />
        </article>
      </div>
    </div>
  </div>
</template>

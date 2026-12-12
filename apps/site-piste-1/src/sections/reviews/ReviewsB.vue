<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
import CountUp from '@saas-blueprint/site-kit/components/CountUp.vue'
import GoogleMark from '@saas-blueprint/site-kit/components/GoogleMark.vue'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'
import ReviewCard from '../../components/ReviewCard.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap rsum">
      <aside class="gbox" data-r="left">
        <div style="display: flex; gap: 10px; align-items: center"><GoogleMark /><b>Avis Google</b></div>
        <div class="big4" style="margin-top: 18px"><CountUp :value="4.9" /></div>
        <StarRating />
        <p class="mut" style="margin: 10px 0 24px">Note moyenne sur {{ company.reviewCount }} avis</p>
        <div class="row">
          <a class="btn" :href="company.mapsUrl" target="_blank" rel="noopener">Voir sur Google</a>
          <a class="btn ghost" :href="company.mapsUrl" target="_blank" rel="noopener">Laisser un avis</a>
        </div>
      </aside>
      <div>
        <p class="lbl" data-r>Avis clients</p>
        <h2 data-r style="--d: 0.1s; margin-bottom: 30px">Ce que disent nos clients</h2>
        <div class="g2c">
          <div v-for="(review, index) in company.reviews.slice(0, 4)" :key="review.author" data-r :style="{ ...delay(index * 0.08), display: 'flex' }">
            <ReviewCard :review="review" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

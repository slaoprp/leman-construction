<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import CountUp from '@saas-blueprint/site-kit/components/CountUp.vue'
import GoogleMark from '@saas-blueprint/site-kit/components/GoogleMark.vue'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'
import ActionButton from '../../components/ActionButton.vue'
import ReviewCard from '../../components/ReviewCard.vue'

const half = Math.ceil(company.reviews.length / 2)
const columns = [company.reviews.slice(0, half), company.reviews.slice(half)].map((reviews) => [...reviews, ...reviews])
</script>

<template>
  <div class="pad">
    <div class="wrap trA">
      <div>
        <span class="pill" data-r>Ce que disent nos clients</span>
        <h2 data-r style="--d: 0.1s">Recommandés par nos clients</h2>
        <p class="mu" data-r style="--d: 0.2s; margin-top: 18px">
          Particuliers, cabinets, propriétaires : ils nous ont confié leur rénovation et le disent sur Google.
        </p>
        <div class="gsum" data-r style="--d: 0.3s">
          <div style="display: flex; gap: 10px; align-items: center"><GoogleMark /><b style="color: #000">Avis Google</b></div>
          <div class="n" style="margin-top: 12px"><CountUp :value="4.9" /><span style="font-size: 24px">/5</span></div>
          <StarRating /> <span class="mu">{{ company.reviewCount }} avis</span>
          <div style="margin-top: 18px"><ActionButton label="Voir sur Google" :href="company.mapsUrl" tone="wh" /></div>
        </div>
      </div>
      <div class="cols" data-r="fade">
        <div v-for="(reviews, column) in columns" :key="column" class="vmq" :style="{ '--mq': column ? '44s' : '38s' }">
          <div :class="['vmq-t', { rev: column }]">
            <ReviewCard v-for="(review, index) in reviews" :key="index" :review="review" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

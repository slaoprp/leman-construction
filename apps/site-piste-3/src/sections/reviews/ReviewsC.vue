<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
import GoogleMark from '@saas-blueprint/site-kit/components/GoogleMark.vue'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'
import ReviewCard from '../../components/ReviewCard.vue'

const featured = company.reviews[1]
const others = [0, 4, 5].flatMap((index) => company.reviews[index] ?? [])
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="ctr">
        <span class="pill" data-r>Ce que disent nos clients</span>
        <h2 data-r style="--d: 0.1s">Une rénovation réussie de A à Z</h2>
      </div>
      <div class="rfeat">
        <div v-if="featured" class="fbig" data-r="left">
          <div style="display: flex; justify-content: space-between"><GoogleMark /><StarRating /></div>
          <blockquote>« {{ featured.quote }} »</blockquote>
          <div class="rw">
            <span class="av">{{ featured.initials }}</span>
            <span><b style="color: #fff">{{ featured.author }}</b><br />Avis Google</span>
          </div>
        </div>
        <div class="sidel">
          <div v-for="(review, index) in others" :key="review.author" data-r="right" :style="delay(index * 0.1)"><ReviewCard :review="review" /></div>
        </div>
      </div>
    </div>
  </div>
</template>

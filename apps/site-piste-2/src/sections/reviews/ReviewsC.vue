<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'
import ReviewAuthor from '../../components/ReviewAuthor.vue'
</script>

<template>
  <div class="blk pad">
    <div class="wrap">
      <div class="ph2">
        <div>
          <p class="tagl" data-r>Avis clients</p>
          <h2 data-r style="--d: 0.1s">{{ company.rating }}/5 sur Google</h2>
        </div>
        <a class="lnk" style="color: #fff" :href="company.mapsUrl" target="_blank" rel="noopener" data-r>↗ Voir les {{ company.reviewCount }} avis</a>
      </div>
      <div class="dkg">
        <article v-for="(review, index) in company.reviews" :key="review.author" data-r :style="delay((index % 3) * 0.08)">
          <StarRating />
          <p>« {{ review.quote }} »</p>
          <ReviewAuthor :review="review" />
        </article>
      </div>
    </div>
  </div>
</template>

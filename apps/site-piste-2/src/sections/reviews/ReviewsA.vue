<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import RatingSticker from '../../components/RatingSticker.vue'
import ReviewAuthor from '../../components/ReviewAuthor.vue'
</script>

<template>
  <div class="pad" style="background: var(--lg)">
    <div class="wrap rvA">
      <div class="im" data-r="left"><img src="/img/contact.webp" alt="Deux personnes consultant un plan sur un chantier" /><RatingSticker /></div>
      <div data-slider="7000">
        <p class="tagl" data-r>Avis clients</p>
        <div class="qq" data-r style="--d: 0.1s">
          <div v-for="(review, index) in company.reviews" :key="review.author" :data-slide="index">
            <blockquote>« {{ review.quote }} »</blockquote>
            <ReviewAuthor :review="review" />
          </div>
        </div>
        <div class="arw" style="margin-top: 30px" data-r>
          <button type="button" data-prev aria-label="Avis précédent">←</button>
          <button type="button" data-next aria-label="Avis suivant">→</button>
        </div>
      </div>
    </div>
  </div>
</template>

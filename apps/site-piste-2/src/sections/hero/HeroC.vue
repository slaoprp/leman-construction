<script setup lang="ts">
import { company, firstSentence } from '@saas-blueprint/site-kit/content'
import GoogleMark from '@saas-blueprint/site-kit/components/GoogleMark.vue'
import MarqueeRow from '@saas-blueprint/site-kit/components/MarqueeRow.vue'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'
import ActionButton from '../../components/ActionButton.vue'
</script>

<template>
  <div class="hC">
    <img src="/img/banner.webp" alt="Ouvrier souriant sur un chantier" data-par=".12" />
    <div class="ghost w" data-r="fade" style="--d: 0.3s">
      <MarqueeRow duration="30s"><span>Rénovation ✦ Gros œuvre ✦ Façades ✦&nbsp;</span></MarqueeRow>
    </div>
    <div class="wrap">
      <p class="tagl" data-r>Léman Construction SA</p>
      <h1 data-r="clip" style="--d: 0.1s">On construit. On tient parole.</h1>
      <div class="row" data-r style="--d: 0.3s">
        <ActionButton label="Demander un devis" /><a class="lnk" style="color: #fff" :href="company.phoneHref">☏ {{ company.phone }}</a>
      </div>
    </div>
    <div class="ticker" data-r="fade" style="--d: 0.5s">
      <MarqueeRow duration="80s">
        <span v-for="review in company.reviews" :key="review.author">
          <GoogleMark /><StarRating style="color: #000" /> « {{ firstSentence(review.quote) }} » · {{ review.author }}
        </span>
        <span><GoogleMark /> {{ company.rating }}/5 sur {{ company.reviewCount }} avis Google</span>
      </MarqueeRow>
    </div>
  </div>
</template>

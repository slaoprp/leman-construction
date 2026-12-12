<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import GoogleMark from '@saas-blueprint/site-kit/components/GoogleMark.vue'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'
import ActionButton from '../../components/ActionButton.vue'
</script>

<template>
  <div class="hB">
    <div class="wrap">
      <div data-r><GoogleBadge /></div>
      <h1 data-r style="--d: 0.1s; margin-top: 24px">Rénover sans compromis</h1>
      <p class="sub" data-r style="--d: 0.2s">
        Appartements, maisons, locaux : nous coordonnons chaque corps de métier pour un intérieur qui vous ressemble, livré dans les délais.
      </p>
      <div data-r style="--d: 0.3s; display: flex; gap: 10px; justify-content: center; flex-wrap: wrap">
        <ActionButton label="Demander un devis" has-dot /><ActionButton label="Nos réalisations" href="#realisations" tone="wh" />
      </div>
      <div class="chipsC" data-r style="--d: 0.4s"><span v-for="service in company.services" :key="service.title">{{ service.title }}</span></div>
    </div>
    <div class="im imr" data-r="fade" style="--d: 0.3s">
      <img src="/img/prop5.jpg" alt="Maison contemporaine avec piscine" />
      <div class="glass" data-slider="5500">
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span style="display: flex; gap: 8px; align-items: center"><GoogleMark /><b style="color: #000">{{ company.rating }}/5</b><span class="mu">· {{ company.reviewCount }} avis Google</span></span>
          <StarRating />
        </div>
        <div class="q">
          <div v-for="(review, index) in company.reviews" :key="review.author" :data-slide="index">
            <blockquote>« {{ review.quote }} »</blockquote>
            <div class="mu" style="font-size: 13px; margin-top: 8px">{{ review.author }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

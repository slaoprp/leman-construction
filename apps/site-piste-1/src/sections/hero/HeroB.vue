<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import GoogleMark from '@saas-blueprint/site-kit/components/GoogleMark.vue'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'
import MaskedWords from '../../components/MaskedWords.vue'
</script>

<template>
  <div class="hB">
    <video autoplay muted loop playsinline preload="auto" poster="/img/hero.jpg" aria-hidden="true">
      <source src="/img/hero.mp4" type="video/mp4" />
    </video>
    <div class="wrap">
      <div>
        <div data-r><GoogleBadge tone="dark" /></div>
        <h1 style="margin-top: 22px"><MaskedWords text="Un seul interlocuteur pour tout votre chantier" :start="0.15" /></h1>
        <p data-r style="--d: 0.6s">
          Rénovation complète, gros œuvre et façades en Suisse romande. Nous coordonnons chaque corps de métier, vous gardez un seul numéro.
        </p>
        <div class="row" data-r style="--d: 0.7s">
          <a class="btn or" href="#contact">Demander un devis</a><a class="btn ghost" :href="company.phoneHref">{{ company.phone }}</a>
        </div>
      </div>
      <div class="rvw" data-slider="5500" data-r="right" style="--d: 0.8s">
        <div class="row" style="justify-content: space-between">
          <span style="display: flex; gap: 8px; align-items: center"><GoogleMark /><b>Avis Google</b></span><StarRating />
        </div>
        <div class="q">
          <div v-for="(review, index) in company.reviews" :key="review.author" :data-slide="index">
            <blockquote>« {{ review.quote }} »</blockquote>
            <div class="who">{{ review.author }}</div>
          </div>
        </div>
        <div class="dots">
          <button v-for="(review, index) in company.reviews" :key="review.author" type="button" :data-dot="index" :aria-label="`Avis ${index + 1}`">
            <div class="pg"><i></i></div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

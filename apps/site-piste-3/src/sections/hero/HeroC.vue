<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import CountUp from '@saas-blueprint/site-kit/components/CountUp.vue'
import GoogleMark from '@saas-blueprint/site-kit/components/GoogleMark.vue'
import StarRating from '@saas-blueprint/site-kit/components/StarRating.vue'
import ActionButton from '../../components/ActionButton.vue'
</script>

<template>
  <div class="hC">
    <div class="tx">
      <span class="pill" data-r style="align-self: flex-start">Rénovation · Suisse romande</span>
      <h1 data-r style="--d: 0.1s">Un intérieur transformé, un seul interlocuteur</h1>
      <p data-r style="--d: 0.2s">De la démolition aux finitions, Léman Construction gère tout et vous tient informé à chaque étape.</p>
      <div data-r style="--d: 0.3s"><ActionButton label="Planifier une visite" has-dot /></div>
    </div>
    <div class="im imr" data-r="fade"><img src="/img/house7.jpg" alt="Villa contemporaine éclairée" /></div>
    <div class="mini">
      <a :href="company.mapsUrl" target="_blank" rel="noopener" data-r style="--d: 0.4s">
        <span style="display: flex; gap: 8px; align-items: center"><GoogleMark /><StarRating /></span>
        <b class="big"><CountUp :value="4.9" />/5</b>
        <span class="mu">{{ company.reviewCount }} avis Google</span>
      </a>
      <div data-r style="--d: 0.5s">
        <img src="/img/yannick.jpg" alt="" style="width: 44px; height: 44px; border-radius: 50%; object-fit: cover" />
        <b style="color: #000">{{ company.founder.name }}</b>
        <span class="mu">Votre interlocuteur unique</span>
      </div>
      <div data-r style="--d: 0.6s"><b class="big"><CountUp :value="840" /></b><span class="mu">mandats depuis 2017</span></div>
    </div>
  </div>
</template>

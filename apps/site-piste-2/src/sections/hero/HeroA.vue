<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import ActionButton from '../../components/ActionButton.vue'

const slides = ['slide1', 'slide2', 'slide3']
const headlines = [
  { title: 'Rénovation complète. Un seul interlocuteur.', text: company.services[0]?.description, tab: 'Rénovation' },
  { title: 'Gros œuvre solide. Délais tenus.', text: company.services[1]?.description, tab: 'Gros œuvre' },
  {
    title: 'Façades refaites. Valeur retrouvée.',
    text: "Briquettes, pierre naturelle, isolation : jusqu'à 6 000 m² de façade livrés à la Plaine du Loup, à Lausanne.",
    tab: 'Façades',
  },
]
</script>

<template>
  <div class="hA" data-slider="6500">
    <div v-for="(photo, index) in slides" :key="photo" class="bg" :data-slide="index">
      <img :src="`/img/${photo}.webp`" :alt="index ? '' : 'Chef de chantier et ouvrier sur un chantier'" />
    </div>
    <div class="ct">
      <p class="k" data-r>// Entreprise générale · Suisse romande</p>
      <div class="tt">
        <div v-for="(headline, index) in headlines" :key="headline.tab" :data-slide="index">
          <h1>{{ headline.title }}</h1>
          <p>{{ headline.text }}</p>
        </div>
      </div>
    </div>
    <div class="cta" data-r style="--d: 0.5s"><ActionButton label="Demander un devis" /><GoogleBadge /></div>
    <div class="thumbs" data-r style="--d: 0.7s">
      <button v-for="(headline, index) in headlines" :key="headline.tab" type="button" :data-dot="index" :aria-label="headline.tab">
        <img :src="`/img/thumb${index + 1}.webp`" alt="" /><span>{{ headline.tab }}</span>
        <div class="pg" style="color: var(--y)"><i></i></div>
      </button>
    </div>
  </div>
</template>

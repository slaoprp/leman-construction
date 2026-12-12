<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
import CountUp from '@saas-blueprint/site-kit/components/CountUp.vue'

const values = [
  { glyph: '◎', title: 'Notre vision', text: 'Des intérieurs sains, lumineux et durables, pensés pour durer.' },
  { glyph: '✦', title: 'Une équipe experte', text: 'Des artisans qualifiés et 64 partenaires, coordonnés par un seul chef de projet.' },
  { glyph: '◇', title: 'Sur mesure', text: 'Chaque projet est mené avec rigueur, selon vos besoins et votre budget.' },
]
</script>

<template>
  <div class="pad" style="background: var(--soft)">
    <div class="wrap who">
      <div>
        <span class="pill" data-r style="background: #fff">Qui sommes-nous</span>
        <h2 data-r style="--d: 0.1s">L'exigence d'un chantier bien mené</h2>
        <p class="mu" data-r style="--d: 0.2s; margin-top: 18px">
          Fondée en 2017 à Servion, Léman Construction réalise des projets résidentiels, commerciaux et publics en Suisse romande, du gros œuvre aux finitions.
        </p>
        <div class="s2" data-r style="--d: 0.3s">
          <div v-for="stat in company.stats" :key="stat.label"><b><CountUp :value="stat.value" />{{ stat.suffix }}</b><span>{{ stat.label }}</span></div>
        </div>
      </div>
      <div class="im imr" data-r="fade"><img src="/img/post3.jpg" alt="Salon rénové aux tons chauds" /></div>
      <div class="vals">
        <div v-for="(value, index) in values" :key="value.title" data-r :style="delay(0.2 + index * 0.1)">
          <i aria-hidden="true">{{ value.glyph }}</i>
          <div><h3>{{ value.title }}</h3><p>{{ value.text }}</p></div>
        </div>
      </div>
    </div>
  </div>
</template>

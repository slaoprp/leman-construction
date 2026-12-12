<script setup lang="ts">
import { delay } from '@saas-blueprint/site-kit/format'
import CountUp from '@saas-blueprint/site-kit/components/CountUp.vue'
import { counters } from '../../brand/about'
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="intro">
        <p class="tagl" data-r style="align-self: start">Qui sommes-nous</p>
        <div>
          <h2 data-r style="--d: 0.1s">Des espaces fiables, bâtis avec précision</h2>
          <p class="mut" data-r style="--d: 0.2s">
            Léman Construction réalise des travaux de construction et de rénovation de qualité, avec des équipes qualifiées et des matériaux choisis pour durer.
          </p>
          <a class="lnk" href="#contact" data-r style="--d: 0.3s">↗ Travaillons ensemble</a>
        </div>
      </div>
      <div class="cnt">
        <div v-for="(counter, index) in counters" :key="counter.title" data-r :style="delay(index * 0.1)">
          <h3>{{ counter.title }}</h3>
          <p class="mut">{{ counter.text }}</p>
          <b><CountUp :value="counter.value" />{{ counter.suffix }}</b>
        </div>
      </div>
    </div>
  </div>
</template>

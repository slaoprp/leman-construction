<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay, twoDigits } from '@saas-blueprint/site-kit/format'
import ActionButton from '../../components/ActionButton.vue'

const photos = ['sv1', 'sv2', 'sv3', 'sv4', 'sv5', 'sv6']
</script>

<template>
  <div class="pad" style="background: var(--lg)">
    <div class="wrap">
      <div class="ph2">
        <div>
          <p class="tagl" data-r>Nos services</p>
          <h2 data-r style="--d: 0.1s">Tous les métiers du bâtiment</h2>
        </div>
        <ActionButton label="Voir tous les services" />
      </div>
      <div class="g3">
        <article v-for="(service, index) in company.services" :key="service.title" class="card" data-r :style="delay((index % 3) * 0.1)">
          <div class="im"><img :src="`/img/${photos[index]}.webp`" alt="" /><span class="n">{{ twoDigits(index) }}</span></div>
          <div class="tx">
            <h3>{{ service.title }}</h3>
            <p>{{ service.description }}</p>
            <a class="lnk" href="#contact">↗ En savoir plus</a>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

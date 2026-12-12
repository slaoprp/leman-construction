<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { twoDigits } from '@saas-blueprint/site-kit/format'

const photos = ['sv1', 'sv2', 'sv3', 'sv4', 'sv5', 'sv6']
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="ph2">
        <div>
          <p class="tagl" data-r>Nos services</p>
          <h2 data-r style="--d: 0.1s">Six métiers, une seule équipe</h2>
        </div>
        <p class="mut" data-r style="max-width: 40ch">Survolez un métier pour voir ce que nous réalisons.</p>
      </div>
      <div class="panels" data-slider="0" data-r="fade">
        <div v-for="(service, index) in company.services" :key="service.title" class="panel" :data-slide="index" :data-dot="index" data-hover tabindex="0">
          <img :src="`/img/${photos[index]}.webp`" alt="" />
          <span class="nm">{{ twoDigits(index) }}</span>
          <span class="vt">{{ service.title }}</span>
          <div class="bx"><h3 style="font-size: 34px">{{ service.title }}</h3><p>{{ service.description }}</p></div>
        </div>
      </div>
    </div>
  </div>
</template>

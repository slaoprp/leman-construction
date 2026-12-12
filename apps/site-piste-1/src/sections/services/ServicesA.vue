<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay, twoDigits } from '@saas-blueprint/site-kit/format'

const photos = ['s1', 's2', 's3', 's4', 's5', 's6']
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="sh">
        <div>
          <p class="lbl" data-r>Services</p>
          <h2 data-r style="--d: 0.1s">Tous les corps de métier, un seul chantier</h2>
        </div>
        <p class="mut" data-r style="--d: 0.2s">Nos équipes et nos 64 partenaires couvrent chaque étape, des fondations aux finitions.</p>
      </div>
      <div class="g3">
        <article v-for="(service, index) in company.services" :key="service.title" class="sc" data-r :style="delay((index % 3) * 0.1)">
          <span class="n">{{ twoDigits(index) }}/</span>
          <div class="im"><img :src="`/img/${photos[index]}.webp`" alt="" /></div>
          <h3>{{ service.title }}</h3>
          <p>{{ service.description }}</p>
        </article>
      </div>
      <div class="chips" data-r>
        <span style="border: 0; background: none; padding-left: 0">Et aussi :</span>
        <span v-for="item in company.moreServices" :key="item">{{ item }}</span>
      </div>
    </div>
  </div>
</template>

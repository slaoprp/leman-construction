<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay, twoDigits } from '@saas-blueprint/site-kit/format'

const photos = ['proc1', 'proc2', 'proc3', 'proc4', 'work3', 'work5']
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <p class="lbl" data-r>Services</p>
      <h2 data-r style="--d: 0.1s; max-width: 18ch; margin-bottom: 48px">Ce que nous faisons, du sol au toit</h2>
      <div class="rows">
        <a v-for="(service, index) in company.services" :key="service.title" class="srow" href="#contact" data-r :style="delay(index * 0.06)">
          <span class="n">{{ twoDigits(index) }}</span>
          <h3>{{ service.title }}</h3>
          <p>{{ service.description }}</p>
          <div class="im"><img :src="`/img/${photos[index]}.webp`" alt="" /></div>
          <span class="ar" aria-hidden="true">→</span>
        </a>
      </div>
      <div class="chips" data-r>
        <span style="border: 0; background: none; padding-left: 0">Et aussi :</span>
        <span v-for="item in company.moreServices" :key="item">{{ item }}</span>
      </div>
    </div>
  </div>
</template>

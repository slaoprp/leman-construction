<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'

const photos = ['sv1', 'sv2', 'sv3', 'sv4', 'sv5', 'sv6']
const codes = ['RC', 'GO', 'FA', 'EL', 'SC', 'FI']
</script>

<template>
  <div class="blk">
    <div class="haz"></div>
    <div class="pad" style="padding-top: 90px">
      <div class="wrap">
        <div class="svh">
          <p class="tagl" data-r style="align-self: start">Nos services</p>
          <h2 data-r style="--d: 0.1s">Des travaux de qualité, du sol au toit</h2>
        </div>
        <div class="svg">
          <a v-for="(service, index) in company.services" :key="service.title" class="svc" href="#contact" data-r :style="delay((index % 3) * 0.08)">
            <div class="bgi"><img :src="`/img/${photos[index]}.webp`" alt="" /></div>
            <span class="ic">{{ codes[index] }}</span>
            <div><h3>{{ service.title }}</h3><p>{{ service.description }}</p></div>
          </a>
        </div>
        <p class="mut" data-r style="margin-top: 28px">Et aussi : {{ company.moreServices.join(' · ') }}</p>
      </div>
    </div>
  </div>
</template>

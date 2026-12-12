<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'

const [first, ...others] = company.services
const middle = others.slice(0, 4)
const last = others[4]
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="ctr">
        <span class="pill" data-r>Nos services</span>
        <h2 data-r style="--d: 0.1s">Du gros œuvre aux finitions</h2>
      </div>
      <div class="bento">
        <div class="ph w2 h2" data-r="zoom"><img src="/img/prop6.jpg" alt="" /><span>{{ first?.title }}</span></div>
        <div class="tx dk" data-r style="--d: 0.1s"><h3>{{ first?.title }}</h3><p>{{ first?.description }}</p></div>
        <div class="ph" data-r style="--d: 0.15s"><img src="/img/post3.jpg" alt="" /><span>Finitions</span></div>
        <div v-for="(service, index) in middle" :key="service.title" class="tx" data-r :style="delay(0.1 + index * 0.06)">
          <h3>{{ service.title }}</h3>
          <p>{{ service.description }}</p>
        </div>
        <div class="ph w2" data-r><img src="/img/house5.jpg" alt="" /><span>{{ last?.title }}</span></div>
        <div class="tx w2" data-r><h3>Et aussi</h3><p>{{ company.moreServices.join(' · ') }}</p></div>
      </div>
    </div>
  </div>
</template>

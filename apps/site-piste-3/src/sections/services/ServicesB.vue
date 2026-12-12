<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { twoDigits } from '@saas-blueprint/site-kit/format'

const photos = ['house5', 'house7', 'house2', 'prop5', 'prop2', 'prop6']
</script>

<template>
  <div class="pad">
    <div class="wrap off">
      <div>
        <span class="pill" data-r>Ce que nous proposons</span>
        <h2 data-r style="--d: 0.1s">Des solutions complètes pour votre intérieur</h2>
        <p class="mu" data-r style="--d: 0.2s; margin-top: 18px">Survolez un métier : chaque panneau montre ce que nous réalisons pour vous.</p>
        <div class="feat" data-r style="--d: 0.3s">
          <b style="color: #000">Et aussi</b>
          <p class="mu" style="margin-top: 6px; font-size: 15px">{{ company.moreServices.join(' · ') }}</p>
        </div>
      </div>
      <div class="vacc" data-slider="0" data-r="fade">
        <div v-for="(service, index) in company.services" :key="service.title" class="vp" :data-slide="index" :data-dot="index" data-hover tabindex="0">
          <img :src="`/img/${photos[index]}.jpg`" alt="" />
          <span class="lb">{{ twoDigits(index) }} {{ service.title }}</span>
          <div class="card"><h3>{{ service.title }}</h3><p>{{ service.description }}</p></div>
        </div>
      </div>
    </div>
  </div>
</template>

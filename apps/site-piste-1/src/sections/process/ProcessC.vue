<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay, twoDigits } from '@saas-blueprint/site-kit/format'
</script>

<template>
  <div class="vband">
    <video autoplay muted loop playsinline preload="metadata" poster="/img/cta.jpg" aria-hidden="true">
      <source src="/img/cta.mp4" type="video/mp4" />
    </video>
    <div class="wrap" style="padding: 120px 24px">
      <p class="lbl" style="color: #fff" data-r>Comment nous travaillons</p>
      <h2 data-r style="--d: 0.1s; max-width: 16ch">Un chantier coordonné, du premier relevé aux clés</h2>
      <div class="glass">
        <div v-for="(step, index) in company.steps" :key="step.title" data-r :style="delay(0.2 + index * 0.1)">
          <b>{{ twoDigits(index) }}</b>
          <h3 style="margin-top: 10px">{{ step.title }}</h3>
          <p>{{ step.description }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

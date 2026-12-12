<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay, twoDigits } from '@saas-blueprint/site-kit/format'
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div style="text-align: center; max-width: 720px; margin: 0 auto">
        <p class="lbl" data-r>Comment nous travaillons</p>
        <h2 data-r style="--d: 0.1s">Quatre étapes, aucune surprise</h2>
      </div>
      <div class="tl">
        <div class="fill" data-r="fade"></div>
        <div v-for="(step, index) in company.steps" :key="step.title" data-r :style="delay(0.2 + index * 0.15)">
          <div class="c">{{ twoDigits(index) }}</div>
          <h3>{{ step.title }}</h3>
          <p>{{ step.description }}</p>
        </div>
      </div>
      <div style="text-align: center; margin-top: 56px" data-r><a class="btn" href="#contact">Planifier une visite</a></div>
    </div>
  </div>
</template>

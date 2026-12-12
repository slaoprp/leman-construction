<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay, twoDigits } from '@saas-blueprint/site-kit/format'
</script>

<template>
  <div class="blk">
    <div class="haz"></div>
    <div class="pad">
      <div class="wrap">
        <div class="svh" style="margin-bottom: 0">
          <p class="tagl" data-r style="align-self: start">Notre méthode</p>
          <h2 data-r style="--d: 0.1s">Quatre étapes, zéro mauvaise surprise</h2>
        </div>
        <div class="stp">
          <div v-for="(step, index) in company.steps" :key="step.title" data-r :style="delay(index * 0.15)">
            <b>{{ twoDigits(index) }}</b>
            <h3 style="margin-top: 18px">{{ step.title }}</h3>
            <p>{{ step.description }}</p>
          </div>
        </div>
      </div>
    </div>
    <div class="haz"></div>
  </div>
</template>

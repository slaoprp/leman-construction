<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay, twoDigits } from '@saas-blueprint/site-kit/format'
import ActionButton from '../../components/ActionButton.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="ctr">
        <span class="pill" data-r>Notre méthode</span>
        <h2 data-r style="--d: 0.1s">Quatre étapes, un seul interlocuteur</h2>
      </div>
      <div class="ps">
        <article v-for="(step, index) in company.steps" :key="step.title" data-r :style="delay(index * 0.1)">
          <b>{{ twoDigits(index) }}</b>
          <h3>{{ step.title }}</h3>
          <p>{{ step.description }}</p>
        </article>
      </div>
      <div style="text-align: center; margin-top: 44px" data-r><ActionButton label="Planifier une visite" has-dot /></div>
    </div>
  </div>
</template>

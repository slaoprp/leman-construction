<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay, twoDigits } from '@saas-blueprint/site-kit/format'
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="dkbox" data-r="zoom">
        <span class="pill" style="background: #111; border-color: #333; color: #bbb">Notre méthode</span>
        <h2 style="max-width: 20ch">Un chantier serein, du premier rendez-vous aux clés</h2>
        <div class="dk4">
          <div v-for="(step, index) in company.steps" :key="step.title" data-r :style="delay(0.15 + index * 0.1)">
            <i><span style="width: 8px; height: 8px; border-radius: 50%; background: var(--gr)"></span>Étape {{ twoDigits(index) }}</i>
            <h3>{{ step.title }}</h3>
            <p style="font-size: 15px">{{ step.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

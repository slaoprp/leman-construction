<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import CountUp from '@saas-blueprint/site-kit/components/CountUp.vue'
</script>

<template>
  <div class="dark">
    <div class="wrap" style="padding: 90px 24px 0">
      <div class="sh" style="margin-bottom: 0">
        <div>
          <p class="lbl" style="color: #fff" data-r>À propos</p>
          <h2 data-r style="--d: 0.1s; max-width: 16ch">Des chiffres qui parlent pour nous</h2>
        </div>
        <p class="mut" data-r style="--d: 0.2s">Depuis 2017, une équipe de terrain et un réseau de partenaires fidèles, pour des chantiers livrés proprement.</p>
      </div>
    </div>
    <div class="wrap">
      <div class="sband" data-r style="margin-top: 50px; border-top: 1px solid #2c2c2c">
        <div v-for="stat in company.stats" :key="stat.label">
          <b><CountUp :value="stat.value" />{{ stat.suffix }}</b><i></i><span class="mut" style="font-size: 15px">{{ stat.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import CountUp from '@saas-blueprint/site-kit/components/CountUp.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="ctr" style="margin-bottom: 0">
        <span class="pill" data-r>Qui sommes-nous</span>
        <h2 data-r style="--d: 0.1s">Une entreprise vaudoise, des clients qui reviennent</h2>
      </div>
      <div class="bigs" data-r>
        <div v-for="stat in company.stats" :key="stat.label"><b><CountUp :value="stat.value" />{{ stat.suffix }}</b><span class="mu">{{ stat.label }}</span></div>
      </div>
      <div class="wide imr" data-r="fade"><img src="/img/contact.jpg" alt="Maison contemporaine au bord d'une pelouse" /></div>
    </div>
  </div>
</template>

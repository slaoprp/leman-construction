<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay, twoDigits } from '@saas-blueprint/site-kit/format'
</script>

<template>
  <div class="pad" style="padding-bottom: 110px">
    <div class="wrap">
      <div class="why">
        <div class="tx">
          <p class="tagl" data-r>Pourquoi nous choisir</p>
          <h2 data-r style="--d: 0.1s">Un chantier clair, de la visite aux clés</h2>
          <p data-r style="--d: 0.2s; margin: 20px 0 24px; max-width: 46ch">
            Un seul chef de projet, un devis détaillé, un planning tenu : vous savez toujours où en est votre chantier.
          </p>
          <a class="lnk" href="#contact" data-r style="--d: 0.3s">↗ Planifier une visite</a>
        </div>
        <div class="im imr" data-r="fade"><img src="/img/why.webp" alt="Façade vitrée d'un immeuble" /></div>
      </div>
      <div class="feats">
        <div v-for="(step, index) in company.steps" :key="step.title" data-r :style="delay(index * 0.1)">
          <small>Étape {{ index + 1 }}</small><b>{{ twoDigits(index) }}</b>
          <h3>{{ step.title }}</h3>
          <p>{{ step.description }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

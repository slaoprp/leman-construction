<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { twoDigits } from '@saas-blueprint/site-kit/format'
import ActionButton from '../../components/ActionButton.vue'
import RatingSticker from '../../components/RatingSticker.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap vt2">
      <div class="stk imr" data-r="fade">
        <img src="/img/values.webp" alt="Chef de chantier devant des pelleteuses au coucher du soleil" /><RatingSticker />
      </div>
      <div>
        <p class="tagl" data-r>Notre méthode</p>
        <h2 data-r style="--d: 0.1s; margin-bottom: 20px">Comment avance votre chantier</h2>
        <div v-for="(step, index) in company.steps" :key="step.title" class="vstep" data-r>
          <b>{{ twoDigits(index) }}</b>
          <div><h3 style="font-size: 28px">{{ step.title }}</h3><p class="mut" style="margin-top: 10px">{{ step.description }}</p></div>
        </div>
        <div style="margin-top: 34px" data-r><ActionButton label="Planifier une visite" /></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
import PlaceIcon from '../../components/PlaceIcon.vue'

const photos = ['prop8', 'prop0', 'prop4', 'house2']
const filters = ['Tout', 'Façade', 'Construction', 'Rénovation']
</script>

<template>
  <div class="pad" style="background: var(--soft)">
    <div class="wrap">
      <div class="ctr" style="margin-bottom: 30px">
        <span class="pill" data-r style="background: #fff">Réalisations</span>
        <h2 data-r style="--d: 0.1s">Trouvez un projet comme le vôtre</h2>
      </div>
      <div class="flt" data-r>
        <button v-for="(filter, index) in filters" :key="filter" type="button" :class="{ cur: index === 0 }" :data-flt="filter">{{ filter }}</button>
      </div>
      <div class="g3p">
        <a v-for="(project, index) in company.projects.slice(0, 4)" :key="project.title" class="pc" href="#contact" :data-c="project.category" data-r :style="delay((index % 3) * 0.08)">
          <div class="im" style="aspect-ratio: 4/3"><img :src="`/img/${photos[index]}.jpg`" alt="" /><span class="tg">{{ project.category }}</span></div>
          <div class="loc"><PlaceIcon />{{ project.place }}</div>
          <div class="ln"><h3>{{ project.title }}</h3><b>{{ project.figure }}</b></div>
        </a>
      </div>
    </div>
  </div>
</template>

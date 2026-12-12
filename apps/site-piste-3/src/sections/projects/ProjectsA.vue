<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
import ActionButton from '../../components/ActionButton.vue'
import PlaceIcon from '../../components/PlaceIcon.vue'

const photos = ['prop8', 'prop0', 'prop4', 'house2']
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div style="display: flex; justify-content: space-between; align-items: end; gap: 30px; margin-bottom: 44px; flex-wrap: wrap">
        <div>
          <span class="pill" data-r>Réalisations</span>
          <h2 data-r style="--d: 0.1s; max-width: 20ch">Des projets pensés pour durer</h2>
        </div>
        <div data-r><ActionButton label="Tous les projets" tone="wh" /></div>
      </div>
      <div class="pg2">
        <a v-for="(project, index) in company.projects" :key="project.title" class="pc" href="#contact" data-r :style="delay((index % 2) * 0.1)">
          <div class="im"><img :src="`/img/${photos[index]}.jpg`" alt="" /><span class="tg">{{ project.category }}</span></div>
          <div class="loc"><PlaceIcon />{{ project.place }}</div>
          <div class="ln"><h3>{{ project.title }}</h3><b>{{ project.figure }}</b></div>
          <p class="ds">{{ project.description }}</p>
        </a>
      </div>
    </div>
  </div>
</template>

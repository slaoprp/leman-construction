<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
import MarqueeRow from '@saas-blueprint/site-kit/components/MarqueeRow.vue'

const photos = ['pr1', 'why', 'who2', 'pr3']
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="ph2">
        <div>
          <p class="tagl" data-r>Projets à la une</p>
          <h2 data-r style="--d: 0.1s">Des réalisations de qualité</h2>
        </div>
        <div class="arw" data-r>
          <button type="button" data-scroll="-1" aria-label="Projet précédent">←</button>
          <button type="button" data-scroll="1" aria-label="Projet suivant">→</button>
        </div>
      </div>
      <div class="car">
        <a v-for="(project, index) in company.projects" :key="project.title" class="pj" href="#contact" data-r :style="delay(index * 0.1)">
          <img :src="`/img/${photos[index]}.webp`" alt="" />
          <span class="tg">{{ project.category }}</span>
          <div class="bx"><h3>{{ project.title }}</h3><small>{{ project.place }} · {{ project.figure }} {{ project.figureLabel }}</small></div>
          <span class="go">↗</span>
        </a>
      </div>
    </div>
    <div class="ghost" style="margin-top: 70px" data-r="fade">
      <MarqueeRow duration="35s"><span>Bâtir le succès ensemble ✦ Bâtir le succès ensemble ✦&nbsp;</span></MarqueeRow>
    </div>
  </div>
</template>

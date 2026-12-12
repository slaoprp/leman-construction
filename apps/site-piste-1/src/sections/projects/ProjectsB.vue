<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'

const photos = ['work1', 'work2', 'work3', 'work4']
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="sh">
        <div>
          <p class="lbl" data-r>Réalisations</p>
          <h2 data-r style="--d: 0.1s">Des projets livrés, du chalet à l'immeuble</h2>
        </div>
        <div class="arw" data-r>
          <button type="button" aria-label="Projet précédent" data-scroll="-1">←</button>
          <button type="button" aria-label="Projet suivant" data-scroll="1">→</button>
        </div>
      </div>
      <div class="car">
        <article v-for="(project, index) in company.projects" :key="project.title" data-r :style="delay(index * 0.08)">
          <img :src="`/img/${photos[index]}.webp`" alt="" />
          <div class="tx">
            <span class="tag">{{ project.category }}</span>
            <h3>{{ project.title }}</h3>
            <span class="mut" style="font-size: 15px">{{ project.place }}</span>
            <p style="font-size: 16px">{{ project.description }}</p>
            <div class="kpi">{{ project.figure }}<small>{{ project.figureLabel }}</small></div>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

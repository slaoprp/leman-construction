<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
import ActionButton from '../../components/ActionButton.vue'

const photos = ['pr1', 'why', 'who2', 'pr3']
</script>

<template>
  <div class="pad" style="background: var(--sky)">
    <div class="wrap">
      <div class="ph2">
        <div>
          <p class="tagl" data-r>Projets à la une</p>
          <h2 data-r style="--d: 0.1s">Quatre chantiers qui nous ressemblent</h2>
        </div>
        <ActionButton label="Tous les projets" />
      </div>
      <div class="msn">
        <a v-for="(project, index) in company.projects.slice(0, 3)" :key="project.title" class="t" href="#contact" data-r="zoom" :style="delay(index * 0.1)">
          <img :src="`/img/${photos[index]}.webp`" alt="" />
          <div class="ov">
            <span class="tagl" style="margin-bottom: 10px; align-self: flex-start">{{ project.category }}</span>
            <h3 style="font-size: 28px">{{ project.title }}</h3>
            <span>{{ project.place }}</span>
            <div class="kp">{{ project.figure }}</div>
            <p>{{ project.description }}</p>
          </div>
        </a>
      </div>
    </div>
  </div>
</template>

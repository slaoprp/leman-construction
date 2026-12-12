<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { twoDigits } from '@saas-blueprint/site-kit/format'

const photos = ['pr1', 'why', 'who2', 'pr3']
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <p class="tagl" data-r>Projets à la une</p>
      <h2 data-r style="--d: 0.1s; margin-bottom: 40px">Réalisations récentes</h2>
      <div class="bigsl" data-slider="6000" data-r="fade">
        <div v-for="(project, index) in company.projects" :key="project.title" :data-slide="index">
          <img :src="`/img/${photos[index]}.webp`" alt="" />
          <div class="cap">
            <span class="tagl" style="margin-bottom: 12px">{{ project.category }} · {{ project.place }}</span>
            <h3 style="font-size: 32px">{{ project.title }}</h3>
            <p>{{ project.description }}</p>
          </div>
        </div>
        <div class="nav">
          <button v-for="(project, index) in company.projects" :key="project.title" type="button" :data-dot="index">
            <div class="pg"><i></i></div><span>{{ twoDigits(index) }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

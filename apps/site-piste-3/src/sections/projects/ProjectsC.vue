<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'

const photos = ['prop8', 'prop0', 'prop4', 'house2']
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="ctr" style="margin-bottom: 40px">
        <span class="pill" data-r>Réalisations</span>
        <h2 data-r style="--d: 0.1s">Nos chantiers en images</h2>
      </div>
      <div class="fsl" data-slider="6000" data-r="zoom">
        <div v-for="(project, index) in company.projects" :key="project.title" :data-slide="index">
          <img :src="`/img/${photos[index]}.jpg`" alt="" />
          <div class="cap">
            <span class="pill" style="background: rgba(255, 255, 255, 0.9)">{{ project.category }} · {{ project.place }}</span>
            <h3>{{ project.title }}</h3>
            <p>{{ project.description }}</p>
          </div>
        </div>
        <div class="nav">
          <button v-for="(project, index) in company.projects" :key="project.title" type="button" :data-dot="index">{{ project.title }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

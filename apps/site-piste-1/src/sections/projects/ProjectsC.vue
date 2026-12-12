<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'

const photos = ['work1', 'work2', 'work3', 'work4']
</script>

<template>
  <div class="pad" style="background: #fff">
    <div class="wrap">
      <p class="lbl" data-r>Réalisations</p>
      <h2 data-r style="--d: 0.1s; margin-bottom: 44px">Quatre chantiers, quatre métiers</h2>
      <div class="spl" data-slider="0">
        <div class="plist" data-r="left">
          <button v-for="(project, index) in company.projects" :key="project.title" type="button" :data-dot="index" data-hover>
            <small>{{ project.category }} · {{ project.place }}</small>
            <h3>{{ project.title }}</h3>
            <span>{{ project.description }}</span>
          </button>
        </div>
        <div class="pimg" data-r="right">
          <div v-for="(project, index) in company.projects" :key="project.title" :data-slide="index">
            <img :src="`/img/${photos[index]}.webp`" alt="" />
            <div class="ov"><div class="kpi" style="margin: 0">{{ project.figure }}<small>{{ project.figureLabel }}</small></div></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

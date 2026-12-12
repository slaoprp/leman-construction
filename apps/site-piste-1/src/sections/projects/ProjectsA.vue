<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'

const photos = ['work1', 'work2', 'work3', 'work4']
const [featured, ...others] = company.projects
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="sh">
        <div>
          <p class="lbl" data-r>Réalisations</p>
          <h2 data-r style="--d: 0.1s">Nos derniers chantiers</h2>
        </div>
        <p class="mut" data-r style="--d: 0.2s">Un aperçu des projets que nous avons planifiés, coordonnés et livrés.</p>
      </div>
      <a href="#contact" class="big imr" data-r="fade"><img :src="`/img/${photos[0]}.webp`" alt="Immeuble en construction" /></a>
      <div v-if="featured" class="meta" data-r>
        <h3>{{ featured.title }}, {{ featured.place }}</h3>
        <span><b>{{ featured.category }} :</b> <span class="mut">{{ featured.figure }} {{ featured.figureLabel }}</span></span>
      </div>
      <div class="g3p">
        <div v-for="(project, index) in others" :key="project.title" data-r :style="delay(index * 0.1)">
          <div class="imr" :style="delay(index * 0.1)"><img :src="`/img/${photos[index + 1]}.webp`" alt="" /></div>
          <div class="meta"><h3>{{ project.title }}</h3><span class="mut">{{ project.place }}</span></div>
        </div>
      </div>
      <div style="text-align: center; margin-top: 40px" data-r><a class="btn ghost" href="#contact">Voir tous les projets</a></div>
    </div>
  </div>
</template>

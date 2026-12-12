<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import CountUp from '@saas-blueprint/site-kit/components/CountUp.vue'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import MarqueeRow from '@saas-blueprint/site-kit/components/MarqueeRow.vue'
import MaskedWords from '../../components/MaskedWords.vue'

const strip = ['work1', 'proc2', 'work2', 'about2', 'work4', 'proc1', 'work5', 'proc4']
</script>

<template>
  <div class="hC">
    <div class="wrap">
      <div data-r><GoogleBadge /></div>
      <h1 style="margin-top: 26px"><MaskedWords text="Bâtir, rénover, coordonner. Depuis 2017." :start="0.1" :step="0.08" /></h1>
      <div class="g2">
        <div data-r style="--d: 0.5s">
          <p class="mut" style="max-width: 48ch; margin-bottom: 26px">
            Léman Construction réunit tous les corps de métier sous un seul chef de projet, de Servion à Lausanne et dans toute la Suisse romande.
          </p>
          <div class="row"><a class="btn" href="#contact">Démarrer un projet</a><a class="btn ghost" href="#realisations">Nos réalisations</a></div>
        </div>
        <div class="stats4" data-r style="--d: 0.65s">
          <div v-for="stat in company.stats" :key="stat.label">
            <b><CountUp :value="stat.value" />{{ stat.suffix }}</b><span>{{ stat.label }}</span>
          </div>
        </div>
      </div>
    </div>
    <MarqueeRow class="strip" data-r="fade" style="--d: 0.8s" duration="60s">
      <img v-for="photo in strip" :key="photo" :src="`/img/${photo}.webp`" alt="" />
    </MarqueeRow>
  </div>
</template>

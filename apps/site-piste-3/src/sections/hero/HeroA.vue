<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import CountUp from '@saas-blueprint/site-kit/components/CountUp.vue'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import ActionButton from '../../components/ActionButton.vue'

const featured = company.projects[0]
</script>

<template>
  <div class="hA">
    <img class="imr-img" src="/img/hero.jpg" alt="Maison contemporaine au bord d'un lac au crépuscule" style="animation: kb 3s cubic-bezier(0.2, 0.7, 0.2, 1) both" />
    <div class="ct">
      <div data-r><GoogleBadge /></div>
      <h1 data-r style="--d: 0.1s; margin-top: 22px">Votre intérieur, entièrement repensé</h1>
      <p data-r style="--d: 0.2s">
        Rénovation d'appartements et de maisons en Suisse romande. Un seul interlocuteur, des finitions soignées, un chantier suivi de près.
      </p>
      <div data-r style="--d: 0.3s"><ActionButton label="Voir nos réalisations" href="#realisations" tone="lt" /></div>
      <div class="st3" data-r style="--d: 0.4s">
        <div><b><CountUp :value="2017" /></b><span>Fondée en</span></div>
        <div><b><CountUp :value="840" /></b><span>Mandats réalisés</span></div>
        <div><b><CountUp :value="4.9" />/5</b><span>Sur Google</span></div>
      </div>
    </div>
    <a v-if="featured" class="notch" href="#realisations" data-r="right" style="--d: 0.6s">
      <img src="/img/prop8.jpg" alt="" style="border-radius: 16px" />
      <div style="flex: 1">
        <div class="mu" style="font-size: 13px">Réalisation · {{ featured.place }}</div>
        <b style="color: #000">{{ featured.title }}</b>
        <div style="font-size: 14px">{{ featured.figure }} {{ featured.figureLabel }}</div>
      </div>
      <span style="width: 36px; height: 36px; border-radius: 50%; background: #000; color: #fff; display: grid; place-items: center; flex: none" aria-hidden="true">↗</span>
    </a>
  </div>
</template>

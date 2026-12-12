<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { twoDigits } from '@saas-blueprint/site-kit/format'

const phases = ['Avant-projet', 'Offre', 'Exécution', 'Livraison']
</script>

<template>
  <div class="dg" data-dg>
    <div class="dg-pin">
      <div class="wrap">
        <div class="dg-hd">
          <p class="lbl" data-r>Comment nous travaillons</p>
          <h2 data-r style="--d: 0.1s">Votre chantier avance, étape par étape</h2>
          <p class="mut" data-r style="--d: 0.2s; margin: 20px 0 28px">Quatre étapes, un seul responsable du début à la fin.</p>
          <a class="btn" href="#contact" data-r style="--d: 0.3s">Planifier une visite</a>
        </div>
        <div class="dg-st">
          <article v-for="(step, index) in company.steps" :key="step.title" class="dc" :style="{ '--i': index, zIndex: index + 1 }">
            <div class="hd"><span>{{ twoDigits(index) }}/</span><span>{{ phases[index] }}</span></div>
            <h3>{{ step.title }}</h3>
            <p class="mut">{{ step.description }}</p>
            <img :src="`/img/proc${index + 1}.webp`" alt="" />
          </article>
        </div>
      </div>
    </div>
  </div>
</template>

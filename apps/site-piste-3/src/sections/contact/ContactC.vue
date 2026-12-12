<script setup lang="ts">
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import QuoteForm from '../../components/QuoteForm.vue'

const slots = ['Lundi matin', 'Mardi après-midi', 'Mercredi', 'Jeudi', 'Vendredi matin']
</script>

<template>
  <div class="pad" style="background: var(--soft)">
    <div class="wrap ctC">
      <div class="yc" data-r="left" style="background: #fff">
        <img src="/img/yannick.jpg" alt="Yannick Oberson" />
        <h2>Réservez une visite avec Yannick</h2>
        <p class="mu">Il vient voir votre chantier, écoute vos besoins et vous envoie un devis détaillé.</p>
        <div>
          <b style="color: #000">Créneau souhaité</b>
          <div class="slots" style="margin-top: 10px">
            <button v-for="(slot, index) in slots" :key="slot" type="button" :class="{ on: index === 1 }" data-slot>{{ slot }}</button>
          </div>
        </div>
        <div><GoogleBadge /></div>
      </div>
      <div data-r="right"><QuoteForm /></div>
    </div>
  </div>
</template>

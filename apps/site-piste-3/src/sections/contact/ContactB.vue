<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import ActionButton from '../../components/ActionButton.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap ctB">
      <div class="dk" data-r="left">
        <span class="pill" style="background: #111; border-color: #333; color: #bbb; align-self: flex-start">Contact</span>
        <h2>Un seul numéro pour tout votre chantier</h2>
        <a class="big" :href="company.phoneHref">{{ company.phone }}</a>
        <p>{{ company.email }}<br />{{ company.address }}<br />{{ company.hours }}</p>
        <div style="display: flex; gap: 12px; flex-wrap: wrap">
          <ActionButton label="Écrire un e-mail" :href="`mailto:${company.email}`" tone="wh" /><GoogleBadge />
        </div>
      </div>
      <div class="im imr" data-r="fade"><img src="/img/prop2.jpg" alt="Maison contemporaine en béton et bois" /></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
</script>

<template>
  <div class="dark cta">
    <div class="wrap">
      <div class="top" data-r>
        <span class="mut">Basé à<b>Servion, Vaud</b></span>
        <span class="mut" style="text-align: right">Demandes de chantier<b>{{ company.email }}</b></span>
      </div>
      <h2 data-r style="--d: 0.1s">Votre prochain chantier commence ici</h2>
      <div class="row" style="justify-content: center; --d: 0.2s" data-r>
        <a class="btn or" :href="`mailto:${company.email}`">Demander un devis</a><a class="btn ghost" :href="company.phoneHref">{{ company.phone }}</a>
      </div>
      <div style="text-align: center; margin-top: 26px" data-r><GoogleBadge tone="dark" /></div>
    </div>
    <div class="giant" data-r style="--d: 0.2s" aria-hidden="true">Léman</div>
  </div>
</template>

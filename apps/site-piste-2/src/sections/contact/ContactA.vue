<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import ActionButton from '../../components/ActionButton.vue'
</script>

<template>
  <div class="ban">
    <img src="/img/strength.webp" alt="Grues sur un chantier" data-par=".1" />
    <div class="wrap">
      <div>
        <p class="tagl" data-r>Contact</p>
        <h2 data-r style="--d: 0.1s; max-width: 14ch">Prêt à lancer votre chantier ?</h2>
        <div style="margin-top: 24px; --d: 0.2s" data-r><GoogleBadge /></div>
      </div>
      <div class="yb" data-r="right">
        <b style="font: 500 18px var(--hd); text-transform: uppercase">Appelez Yannick</b>
        <a class="big" :href="company.phoneHref">{{ company.phone }}</a>
        <p style="font-size: 15px; margin-bottom: 20px">{{ company.hours }}<br />{{ company.address }}</p>
        <ActionButton label="Demander un devis" :href="`mailto:${company.email}`" tone="blk" />
      </div>
    </div>
  </div>
</template>

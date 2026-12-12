<script setup lang="ts">
import { company, contactLines } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
</script>

<template>
  <div class="vband">
    <video autoplay muted loop playsinline preload="metadata" poster="/img/cta.jpg" aria-hidden="true">
      <source src="/img/cta.mp4" type="video/mp4" />
    </video>
    <div class="wrap fq" style="padding: 120px 24px; align-items: center">
      <div>
        <p class="lbl" style="color: #fff" data-r>Contact</p>
        <h2 data-r style="--d: 0.1s">Parlons de votre projet</h2>
        <p data-r style="--d: 0.2s; color: #ddd; margin: 18px 0 28px; max-width: 44ch">
          Un appel ou un message suffit : nous venons voir le chantier et vous envoyons un devis détaillé.
        </p>
        <div class="row" data-r style="--d: 0.3s"><a class="btn or" :href="company.phoneHref">Appeler le {{ company.phone }}</a></div>
      </div>
      <div class="cinfo" data-r="right">
        <div v-for="line in contactLines()" :key="line.label"><small>{{ line.label }}</small>{{ line.value }}</div>
        <div style="grid-column: 1/-1; display: flex; justify-content: space-between; align-items: center">
          <GoogleBadge tone="dark" /><a class="lnk" style="color: #fff" :href="company.mapsUrl" target="_blank" rel="noopener">Itinéraire ↗</a>
        </div>
      </div>
    </div>
  </div>
</template>

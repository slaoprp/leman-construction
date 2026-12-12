<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import BrandLogo from './BrandLogo.vue'
import type { LogoId } from '../brand/logos'

defineProps<{ logo: LogoId }>()
</script>

<template>
  <footer>
    <div class="haz"></div>
    <div class="wrap">
      <div class="g">
        <div>
          <div class="flogo"><BrandLogo :logo="logo" tone="dark" /></div>
          <p style="max-width: 34ch">Construction et rénovation en Suisse romande, depuis 2017.</p>
        </div>
        <div>
          <h4>Navigation</h4>
          <p><a href="#apropos">À propos</a><br /><a href="#services">Services</a><br /><a href="#realisations">Réalisations</a><br /><a href="#avis">Avis</a></p>
        </div>
        <div>
          <h4>Services</h4>
          <p><template v-for="service in company.services.slice(0, 4)" :key="service.title">{{ service.title }}<br /></template></p>
        </div>
        <div>
          <h4>Contact</h4>
          <p>{{ company.address }}<br /><a :href="company.phoneHref">{{ company.phone }}</a><br /><a :href="`mailto:${company.email}`">{{ company.email }}</a></p>
        </div>
      </div>
      <div class="cp">
        <span>© 2026 Léman Construction SA</span>
        <span>Servion, Suisse romande</span>
      </div>
    </div>
  </footer>
</template>

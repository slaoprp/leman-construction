<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import BrandLogo from './BrandLogo.vue'
import type { LogoId } from '../brand/logos'

defineProps<{ logo: LogoId }>()
</script>

<template>
  <footer>
    <div class="wrap">
      <div class="g">
        <div>
          <div class="flogo"><BrandLogo :logo="logo" tone="dark" /></div>
          <p>{{ company.phone }}<br />{{ company.email }}<br />{{ company.address }}</p>
        </div>
        <div>
          <h4>Navigation</h4>
          <p><a href="#top">Accueil</a><br /><a href="#apropos">À propos</a><br /><a href="#services">Services</a><br /><a href="#realisations">Réalisations</a><br /><a href="#contact">Contact</a></p>
        </div>
        <div>
          <h4>Services</h4>
          <p><template v-for="service in company.services.slice(0, 5)" :key="service.title">{{ service.title }}<br /></template></p>
        </div>
      </div>
      <div class="cp">
        <span>© 2026 Léman Construction SA</span>
        <span>Servion, Suisse romande</span>
      </div>
    </div>
  </footer>
</template>

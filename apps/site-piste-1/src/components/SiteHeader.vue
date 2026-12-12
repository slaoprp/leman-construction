<script setup lang="ts">
import { computed } from 'vue'
import type { SectionId } from '@saas-blueprint/site-kit/site-config'
import BrandLogo from './BrandLogo.vue'
import type { LogoId } from '../brand/logos'

const props = defineProps<{ logo: LogoId; sections: SectionId[] }>()
const links: Array<{ section: SectionId; href: string; label: string }> = [
  { section: 'about', href: '#apropos', label: 'À propos' },
  { section: 'projects', href: '#realisations', label: 'Réalisations' },
  { section: 'services', href: '#services', label: 'Services' },
  { section: 'contact', href: '#contact', label: 'Contact' },
]
const visibleLinks = computed(() => links.filter((link) => props.sections.includes(link.section)))
</script>

<template>
  <header class="hdr">
    <div class="wrap">
      <a class="logo" href="#top"><BrandLogo :logo="logo" /></a>
      <nav aria-label="Navigation principale">
        <a class="on" href="#top">Accueil</a>
        <a v-for="link in visibleLinks" :key="link.href" :href="link.href">{{ link.label }}</a>
      </nav>
      <a class="btn" href="#contact">Demander un devis</a>
    </div>
  </header>
</template>

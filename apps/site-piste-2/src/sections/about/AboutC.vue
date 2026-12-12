<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import ActionButton from '../../components/ActionButton.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap fdr">
      <div class="ph" data-r="left"><img src="/img/yannick.jpg" alt="Yannick Oberson, fondateur de Léman Construction" /></div>
      <div>
        <p class="tagl" data-r>Le fondateur</p>
        <blockquote data-r style="--d: 0.1s">« Que les travaux se passent bien, et que le résultat soit à la hauteur. »</blockquote>
        <p class="mut" data-r style="--d: 0.2s; margin-top: 22px; max-width: 56ch">{{ company.founder.quote }}</p>
        <p data-r style="--d: 0.3s; margin-top: 20px">
          <b style="font: 500 20px var(--hd); text-transform: uppercase">{{ company.founder.name }}</b><br /><span class="mut">{{ company.founder.role }}</span>
        </p>
        <div class="chips" data-r style="--d: 0.4s"><span v-for="tag in company.founder.tags" :key="tag">{{ tag }}</span></div>
        <div style="margin-top: 28px; display: flex; gap: 16px; flex-wrap: wrap; align-items: center; --d: 0.5s" data-r>
          <ActionButton label="Parler de mon projet" /><GoogleBadge tone="y" />
        </div>
      </div>
    </div>
  </div>
</template>

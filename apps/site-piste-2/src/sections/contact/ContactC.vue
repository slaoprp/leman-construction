<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import MarqueeRow from '@saas-blueprint/site-kit/components/MarqueeRow.vue'
import ActionButton from '../../components/ActionButton.vue'
</script>

<template>
  <div class="pad" style="overflow: hidden">
    <div class="ghost" data-r="fade">
      <MarqueeRow duration="30s"><span>Parlons de votre chantier ✦ Parlons de votre chantier ✦&nbsp;</span></MarqueeRow>
    </div>
    <div class="wrap" style="margin-top: 40px">
      <p class="tagl" data-r>Un seul numéro</p>
      <p class="huge" data-r="clip" style="--d: 0.1s"><a :href="company.phoneHref">{{ company.phone }}</a></p>
      <div style="display: flex; gap: 20px; flex-wrap: wrap; align-items: center; margin-top: 34px; --d: 0.3s" data-r>
        <ActionButton label="Écrire un message" :href="`mailto:${company.email}`" tone="blk" /><GoogleBadge tone="y" />
        <span class="mut">{{ company.address }} · {{ company.hours }}</span>
      </div>
    </div>
  </div>
</template>

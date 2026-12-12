<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import ActionButton from '../../components/ActionButton.vue'
import RatingSticker from '../../components/RatingSticker.vue'
</script>

<template>
  <div class="hB">
    <div class="l">
      <p class="tagl" data-r>Entreprise générale depuis 2017</p>
      <h1 data-r="clip" style="--d: 0.1s">Votre chantier, <em>tenu</em> de A à Z</h1>
      <p data-r style="--d: 0.25s; color: #ddd; max-width: 48ch; font-size: 17px">
        Démolition, maçonnerie, électricité, sanitaire, carrelage, peinture : nos équipes gèrent tout, de la première visite à la remise des clés.
      </p>
      <div style="display: flex; gap: 16px; flex-wrap: wrap; --d: 0.35s" data-r>
        <ActionButton label="Demander un devis" /><ActionButton :label="company.phone" :href="company.phoneHref" tone="blk" />
      </div>
    </div>
    <div class="r">
      <div class="imr" data-r="fade"><img src="/img/who1.webp" alt="Coffrage d'un bâtiment en construction" /></div>
      <div class="imr" data-r="fade" style="--d: 0.2s"><img src="/img/about.webp" alt="Ouvriers posant un plafond" /></div>
      <RatingSticker />
    </div>
  </div>
</template>

<script setup lang="ts">
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import MaskedWords from '../../components/MaskedWords.vue'
</script>

<template>
  <div class="hA">
    <div class="l">
      <h1><MaskedWords text="Chantiers complexes, un seul interlocuteur" :start="0.1" /></h1>
      <p class="mut" data-r style="--d: 0.5s">
        De la démolition aux finitions, Léman Construction coordonne tous les corps de métier pour les particuliers, les gérances et les architectes de Suisse romande.
      </p>
      <div class="row" data-r style="--d: 0.6s">
        <a class="btn" href="#contact">Démarrer un projet</a><a class="btn ghost" href="#realisations">Voir les réalisations</a>
      </div>
      <div data-r style="--d: 0.7s"><GoogleBadge /></div>
      <a class="pcard" href="#realisations" data-r style="--d: 0.9s">
        <img src="/img/card.webp" alt="Immeuble en construction" />
        <div>
          <h3>Plaine du Loup, Lausanne</h3>
          <div><b>Ouvrage :</b> <span class="mut">façade en briquettes, 5 étages</span></div>
          <div><b>Surface :</b> <span class="mut">6 000 m² et 300 m² de dalles</span></div>
          <div><b>Statut :</b> <span class="mut">livré</span></div>
        </div>
      </a>
    </div>
    <div class="r" data-r="wipe" style="--d: 0.15s">
      <video autoplay muted loop playsinline preload="auto" poster="/img/hero.jpg" aria-label="Équipe qui coordonne un chantier">
        <source src="/img/hero.mp4" type="video/mp4" />
      </video>
    </div>
  </div>
</template>

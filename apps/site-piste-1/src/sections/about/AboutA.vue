<script setup lang="ts">
import CountUp from '@saas-blueprint/site-kit/components/CountUp.vue'
</script>

<template>
  <div class="pad" style="background: #fff">
    <div class="wrap ab">
      <div>
        <p class="lbl" data-r>À propos</p>
        <h2 data-r style="--d: 0.1s">Une entreprise bâtie autour de vos chantiers</h2>
        <p class="lead mut" data-r style="--d: 0.2s">
          Depuis 2017, Léman Construction réalise des projets résidentiels, commerciaux et publics en Suisse romande. Une équipe polyvalente, du gros œuvre aux finitions, et un engagement : des résultats à la hauteur de vos attentes.
        </p>
        <a class="lnk" href="#contact" data-r style="--d: 0.3s">Parler à Yannick ↗</a>
        <div class="since" data-r style="--d: 0.4s">
          <b><CountUp :value="840" /></b><span class="mut" style="font-size: 15px">mandats réalisés depuis 2017</span>
          <img src="/img/about1.webp" alt="Façade d'immeuble en construction" />
        </div>
      </div>
      <div>
        <div class="imr" data-r="fade">
          <img src="/img/about2.webp" alt="Équipe autour des plans d'un chantier" style="width: 100%; aspect-ratio: 4/3; object-fit: cover" />
        </div>
        <table class="tbl" data-r>
          <tbody>
            <tr><td>Approche</td><td>Un seul interlocuteur</td></tr>
            <tr><td>Zone</td><td>Suisse romande, depuis Servion</td></tr>
            <tr><td>Domaines</td><td>12 corps de métier</td></tr>
            <tr><td>Clients</td><td>Particuliers, gérances, architectes</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

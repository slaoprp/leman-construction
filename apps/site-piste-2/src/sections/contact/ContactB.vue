<script setup lang="ts">
import { company, contactLines } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
</script>

<template>
  <div class="cf">
    <div class="l">
      <p class="tagl" data-r>Contact</p>
      <h2 data-r style="--d: 0.1s; margin-bottom: 30px">Demandez votre devis</h2>
      <figure class="yk" data-r style="--d: 0.15s">
        <img src="/img/yannick.jpg" alt="Yannick Oberson, fondateur de Léman Construction" />
        <figcaption><b>{{ company.founder.name }}</b><span>{{ company.founder.role }}, il lit chaque demande et vous rappelle.</span></figcaption>
      </figure>
      <div v-for="(line, index) in contactLines()" :key="line.label" data-r :style="delay(0.2 + index * 0.06)">
        <small>{{ line.label }}</small>{{ line.value }}
      </div>
      <div style="margin-top: 18px" data-r><GoogleBadge tone="y" /></div>
    </div>
    <form class="form" data-r="right" data-thanks="Merci, à très vite">
      <label>Nom complet<input required autocomplete="name" /></label>
      <label>Téléphone<input type="tel" autocomplete="tel" /></label>
      <label class="full">E-mail<input type="email" required autocomplete="email" /></label>
      <label class="full">Type de projet<select>
        <option v-for="service in company.services" :key="service.title">{{ service.title }}</option>
        <option>Petits travaux</option>
      </select></label>
      <label class="full">Votre projet<textarea rows="5" required></textarea></label>
      <button class="btn full" type="submit" style="border: 0; cursor: pointer; justify-self: start"><i>↗</i><span data-label>Envoyer ma demande</span></button>
    </form>
  </div>
</template>

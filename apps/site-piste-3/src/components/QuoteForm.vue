<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
</script>

<template>
  <form class="form" data-thanks="Merci, nous vous rappelons">
    <label>Prénom<input required autocomplete="given-name" /></label>
    <label>Nom<input required autocomplete="family-name" /></label>
    <label>E-mail<input type="email" required autocomplete="email" /></label>
    <label>Téléphone<input type="tel" autocomplete="tel" /></label>
    <label class="full">Type de projet<select>
      <option v-for="service in company.services" :key="service.title">{{ service.title }}</option>
      <option>Petits travaux</option>
    </select></label>
    <label class="full">Votre projet<textarea rows="3"></textarea></label>
    <button type="submit">Envoyer ma demande</button>
  </form>
</template>

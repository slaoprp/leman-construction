<script setup lang="ts">
import { company, contactLines } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'

const projectTypes = ['Rénovation complète', 'Maçonnerie et gros œuvre', 'Façade', 'Électricité', 'Sanitaire et cuisine', 'Petits travaux']
</script>

<template>
  <div class="pad">
    <div class="wrap fq">
      <div>
        <p class="lbl" data-r>Contact</p>
        <h2 data-r style="--d: 0.1s">Demandez votre devis</h2>
        <p class="mut" data-r style="--d: 0.2s; margin-top: 16px">Décrivez votre projet en quelques lignes, nous vous rappelons pour fixer une visite.</p>
        <div class="clist" data-r style="--d: 0.3s">
          <div v-for="line in contactLines()" :key="line.label"><small>{{ line.label }}</small>{{ line.value }}</div>
        </div>
        <div style="margin-top: 24px" data-r><GoogleBadge /></div>
      </div>
      <form class="form" data-r="right" data-thanks="Merci, nous vous recontactons">
        <div class="fperson">
          <img src="/img/yannick.jpg" alt="Yannick Oberson" />
          <div>
            <b>{{ company.founder.name }}</b><br />
            <span class="mut">{{ company.founder.role }}. C'est lui qui lit votre demande et vient voir le chantier.</span>
          </div>
        </div>
        <label>Nom complet<input required autocomplete="name" /></label>
        <label>Téléphone<input type="tel" autocomplete="tel" /></label>
        <label class="full">E-mail<input type="email" required autocomplete="email" /></label>
        <label class="full">Type de projet<select><option v-for="type in projectTypes" :key="type">{{ type }}</option></select></label>
        <label class="full">Votre projet<textarea rows="5" required></textarea></label>
        <button class="btn full" type="submit" style="justify-content: center; cursor: pointer">Envoyer ma demande</button>
      </form>
    </div>
  </div>
</template>

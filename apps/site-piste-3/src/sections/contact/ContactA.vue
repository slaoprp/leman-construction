<script setup lang="ts">
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import QuoteForm from '../../components/QuoteForm.vue'
</script>

<template>
  <div class="ctA">
    <div class="wrap">
      <div class="ctr" style="margin-bottom: 30px">
        <span class="pill" data-r>Contact</span>
        <h2 data-r style="--d: 0.1s">Parlons de votre rénovation</h2>
        <p class="mu" data-r style="--d: 0.2s; margin-top: 14px">
          Un projet, une question ? Laissez-nous vos coordonnées, nous vous rappelons pour fixer une visite.
        </p>
        <div data-r style="--d: 0.25s; margin-top: 18px"><GoogleBadge /></div>
      </div>
      <div data-r style="--d: 0.3s"><QuoteForm /></div>
    </div>
    <div class="bgimg"><img src="/img/contact.jpg" alt="Maison contemporaine au bord d'une pelouse" /></div>
  </div>
</template>

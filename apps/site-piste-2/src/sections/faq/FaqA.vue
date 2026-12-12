<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import FaqItem from '@saas-blueprint/site-kit/components/FaqItem.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap fqA">
      <div class="im imr" data-r="fade">
        <img src="/img/sv4.webp" alt="Équipe autour d'un plan" />
        <div class="bx">
          <b style="font: 500 20px var(--hd); text-transform: uppercase">Une autre question ?</b><br />
          <a :href="company.phoneHref" style="font: 600 26px var(--hd)">{{ company.phone }}</a>
        </div>
      </div>
      <div>
        <p class="tagl" data-r>Questions fréquentes</p>
        <h2 data-r style="--d: 0.1s; margin-bottom: 24px">Vos questions, nos réponses</h2>
        <div data-single data-r style="--d: 0.2s">
          <FaqItem v-for="(entry, index) in company.faq" :key="entry.question" :question="entry.question" :answer="entry.answer" :is-open="index === 0" />
        </div>
      </div>
    </div>
  </div>
</template>

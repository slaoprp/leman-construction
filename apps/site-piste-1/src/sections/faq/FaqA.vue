<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import FaqItem from '@saas-blueprint/site-kit/components/FaqItem.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap fq">
      <div>
        <p class="lbl" data-r>Questions fréquentes</p>
        <h2 data-r style="--d: 0.1s">Vos questions, nos réponses</h2>
        <div class="help" data-r style="--d: 0.2s">
          <p style="font: 600 20px var(--hd)">Une autre question ?</p>
          <p style="color: #a9a8a2; margin: 8px 0 18px; font-size: 16px">Yannick vous répond directement.</p>
          <a class="btn or" :href="company.phoneHref">{{ company.phone }}</a>
        </div>
      </div>
      <div data-single data-r style="--d: 0.15s">
        <FaqItem v-for="(entry, index) in company.faq" :key="entry.question" :question="entry.question" :answer="entry.answer" :is-open="index === 0" />
      </div>
    </div>
  </div>
</template>

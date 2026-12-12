<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import FaqItem from '@saas-blueprint/site-kit/components/FaqItem.vue'
import ActionButton from '../../components/ActionButton.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap fqA">
      <div>
        <span class="pill" data-r>Centre d'aide</span>
        <h2 data-r style="--d: 0.1s">Questions fréquentes</h2>
        <p class="mu" data-r style="--d: 0.2s; margin: 18px 0 26px">Une question qui n'est pas ici ? Yannick vous répond directement.</p>
        <div data-r style="--d: 0.3s"><ActionButton :label="company.phone" :href="company.phoneHref" has-dot /></div>
      </div>
      <div data-single data-r style="--d: 0.15s">
        <FaqItem v-for="(entry, index) in company.faq" :key="entry.question" :question="entry.question" :answer="entry.answer" :is-open="index === 0" />
      </div>
    </div>
  </div>
</template>

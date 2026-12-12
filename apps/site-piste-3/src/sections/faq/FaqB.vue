<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import FaqItem from '@saas-blueprint/site-kit/components/FaqItem.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="ctr" style="margin-bottom: 34px">
        <span class="pill" data-r>Centre d'aide</span>
        <h2 data-r style="--d: 0.1s">Tout savoir avant de rénover</h2>
      </div>
      <div class="rbox" data-r="zoom" data-single>
        <FaqItem v-for="(entry, index) in company.faq" :key="entry.question" :question="entry.question" :answer="entry.answer" :is-open="index === 0" />
      </div>
    </div>
  </div>
</template>

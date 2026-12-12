<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
import FaqItem from '@saas-blueprint/site-kit/components/FaqItem.vue'

const columns = [0, 1].map((column) => company.faq.filter((_, index) => index % 2 === column))
</script>

<template>
  <div class="pad" style="background: var(--sky)">
    <div class="wrap">
      <div style="text-align: center; margin-bottom: 44px">
        <p class="tagl" data-r>Questions fréquentes</p>
        <h2 data-r style="--d: 0.1s">Tout savoir avant de commencer</h2>
      </div>
      <div class="two">
        <div v-for="(entries, column) in columns" :key="column" data-r :style="delay(column * 0.1)">
          <FaqItem v-for="entry in entries" :key="entry.question" :question="entry.question" :answer="entry.answer" />
        </div>
      </div>
    </div>
  </div>
</template>

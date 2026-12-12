<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay, twoDigits } from '@saas-blueprint/site-kit/format'
import FaqItem from '@saas-blueprint/site-kit/components/FaqItem.vue'
</script>

<template>
  <div class="blk pad dkf">
    <div class="wrap">
      <p class="tagl" data-r>Questions fréquentes</p>
      <h2 data-r style="--d: 0.1s; margin-bottom: 30px">Six réponses avant le premier coup de pioche</h2>
      <div data-single>
        <div v-for="(entry, index) in company.faq" :key="entry.question" data-r :style="delay(index * 0.05)">
          <FaqItem :question="entry.question" :answer="entry.answer"><small>{{ twoDigits(index) }}</small></FaqItem>
        </div>
      </div>
    </div>
  </div>
</template>

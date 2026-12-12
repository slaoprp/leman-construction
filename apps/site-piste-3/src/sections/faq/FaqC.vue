<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="ctr">
        <span class="pill" data-r>Centre d'aide</span>
        <h2 data-r style="--d: 0.1s">Vos questions, nos réponses</h2>
      </div>
      <div class="qg">
        <article v-for="(entry, index) in company.faq" :key="entry.question" data-r :style="delay((index % 2) * 0.08)">
          <h3>{{ entry.question }}</h3>
          <p>{{ entry.answer }}</p>
        </article>
      </div>
    </div>
  </div>
</template>

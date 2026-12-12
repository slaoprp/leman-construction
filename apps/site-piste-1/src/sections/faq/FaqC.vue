<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay, twoDigits } from '@saas-blueprint/site-kit/format'
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="sh">
        <div>
          <p class="lbl" data-r>Questions fréquentes</p>
          <h2 data-r style="--d: 0.1s">L'essentiel en six réponses</h2>
        </div>
        <a class="btn" href="#contact" data-r>Poser une question</a>
      </div>
      <div class="fgrid">
        <article v-for="(entry, index) in company.faq" :key="entry.question" data-r :style="delay((index % 3) * 0.08)">
          <b>{{ twoDigits(index) }}</b>
          <h3>{{ entry.question }}</h3>
          <p>{{ entry.answer }}</p>
        </article>
      </div>
    </div>
  </div>
</template>

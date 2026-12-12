<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { delay } from '@saas-blueprint/site-kit/format'

const icons = ['⌂', '▦', '▤', 'ϟ', '◌', '✎']
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="ctr">
        <span class="pill" data-r>Nos services</span>
        <h2 data-r style="--d: 0.1s">Une gamme complète de travaux de rénovation</h2>
      </div>
      <div class="g3">
        <article v-for="(service, index) in company.services" :key="service.title" class="sc" data-r :style="delay((index % 3) * 0.08)">
          <span class="ic" aria-hidden="true">{{ icons[index] }}</span>
          <h3>{{ service.title }}</h3>
          <p>{{ service.description }}</p>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap fnd">
      <div class="ph" data-r="left"><img src="/img/yannick.jpg" alt="Yannick Oberson, fondateur de Léman Construction" /></div>
      <div>
        <p class="lbl" data-r>Le fondateur</p>
        <blockquote data-r style="--d: 0.1s">« {{ company.founder.quote }} »</blockquote>
        <p data-r style="--d: 0.2s; margin-top: 26px"><b>{{ company.founder.name }}</b><br /><span class="mut">{{ company.founder.role }}</span></p>
        <div class="chips" data-r style="--d: 0.3s"><span v-for="tag in company.founder.tags" :key="tag">{{ tag }}</span></div>
        <div class="row" data-r style="--d: 0.4s; margin-top: 30px"><a class="btn" href="#contact">Parler de mon projet</a><GoogleBadge /></div>
      </div>
    </div>
  </div>
</template>

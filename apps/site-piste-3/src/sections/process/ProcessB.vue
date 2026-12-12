<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { twoDigits } from '@saas-blueprint/site-kit/format'
import FaqItem from '@saas-blueprint/site-kit/components/FaqItem.vue'
import ActionButton from '../../components/ActionButton.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap pB">
      <div class="im imr" data-r="fade"><img src="/img/post2.jpg" alt="Couple qui signe un projet de rénovation" /></div>
      <div>
        <span class="pill" data-r>Notre méthode</span>
        <h2 data-r style="--d: 0.1s; margin-bottom: 24px">Comment se déroule votre rénovation</h2>
        <div data-single data-r style="--d: 0.2s">
          <FaqItem v-for="(step, index) in company.steps" :key="step.title" :question="step.title" :answer="step.description" :is-open="index === 0">{{ twoDigits(index) }}&nbsp;&nbsp;</FaqItem>
        </div>
        <div style="margin-top: 30px" data-r><ActionButton label="Planifier une visite" has-dot /></div>
      </div>
    </div>
  </div>
</template>

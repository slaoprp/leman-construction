<script setup lang="ts">
import { company, type FaqTopic } from '@saas-blueprint/site-kit/content'
import FaqItem from '@saas-blueprint/site-kit/components/FaqItem.vue'

const topics: FaqTopic[] = ['Chantier', 'Devis', 'Zone']
const entriesAbout = (topic: FaqTopic) => company.faq.filter((entry) => entry.topic === topic)
</script>

<template>
  <div class="pad" style="background: #fff">
    <div class="wrap">
      <div style="text-align: center">
        <p class="lbl" data-r>Questions fréquentes</p>
        <h2 data-r style="--d: 0.1s">Tout savoir avant de commencer</h2>
      </div>
      <div data-slider="0">
        <div class="ftabs" data-r>
          <button v-for="(topic, index) in topics" :key="topic" type="button" :data-dot="index">{{ topic }}</button>
        </div>
        <div class="fpanes">
          <div v-for="(topic, index) in topics" :key="topic" :data-slide="index" data-single>
            <FaqItem
              v-for="(entry, position) in entriesAbout(topic)"
              :key="entry.question"
              :question="entry.question"
              :answer="entry.answer"
              :is-open="position === 0"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

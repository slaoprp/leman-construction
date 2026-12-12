<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import { twoDigits } from '@saas-blueprint/site-kit/format'

const photos = ['proc1', 'proc2', 'proc3', 'proc4', 'work3', 'work5']
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="sh">
        <div>
          <p class="lbl" data-r>Services</p>
          <h2 data-r style="--d: 0.1s">Un métier, une équipe, un résultat</h2>
        </div>
        <a class="btn" href="#contact" data-r>Parler de mon projet</a>
      </div>
      <div class="tabs" data-slider="0">
        <div class="list" data-r="left">
          <button v-for="(service, index) in company.services" :key="service.title" type="button" :data-dot="index" data-hover>
            {{ service.title }}<span aria-hidden="true">{{ twoDigits(index) }}</span>
          </button>
        </div>
        <div class="pane" data-r="right">
          <div v-for="(service, index) in company.services" :key="service.title" :data-slide="index">
            <div style="overflow: hidden"><img :src="`/img/${photos[index]}.webp`" alt="" /></div>
            <div>
              <p style="font-size: 19px">{{ service.description }}</p>
              <div class="chips" style="margin-top: 16px"><span v-for="work in service.works" :key="work">{{ work }}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

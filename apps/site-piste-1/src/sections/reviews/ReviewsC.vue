<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
</script>

<template>
  <div class="pad" style="background: #fff">
    <div class="wrap">
      <div style="text-align: center" data-r>
        <p class="lbl">Avis clients</p>
        <div><GoogleBadge /></div>
      </div>
      <div data-slider="7000" style="margin-top: 50px; --d: 0.2s" data-r>
        <div class="qbig">
          <div v-for="(review, index) in company.reviews" :key="review.author" :data-slide="index">
            <blockquote>« {{ review.quote }} »</blockquote>
            <div class="who2">
              <span class="av">{{ review.initials }}</span><span><b>{{ review.author }}</b> · <span class="mut">Avis Google</span></span>
            </div>
          </div>
        </div>
        <div class="qdots">
          <button v-for="(review, index) in company.reviews" :key="review.author" type="button" :data-dot="index" :aria-label="`Avis ${index + 1}`">
            <div class="pg"><i></i></div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

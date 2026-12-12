<script setup lang="ts">
import { company } from '@saas-blueprint/site-kit/content'
import GoogleBadge from '@saas-blueprint/site-kit/components/GoogleBadge.vue'
import ActionButton from '../../components/ActionButton.vue'
</script>

<template>
  <div class="pad">
    <div class="wrap">
      <div class="fcard" data-r="zoom">
        <img src="/img/yannick.jpg" alt="Yannick Oberson, fondateur de Léman Construction" />
        <div>
          <span class="pill" style="background: #fff">Le fondateur</span>
          <blockquote>« {{ company.founder.quote }} »</blockquote>
          <p style="margin-top: 22px"><b style="color: #000">{{ company.founder.name }}</b><br /><span class="mu">{{ company.founder.role }}</span></p>
          <div class="tags"><span v-for="tag in company.founder.tags" :key="tag">{{ tag }}</span></div>
          <div style="margin-top: 26px; display: flex; gap: 12px; flex-wrap: wrap; align-items: center">
            <ActionButton label="Parler à Yannick" has-dot /><GoogleBadge />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

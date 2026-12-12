<script setup lang="ts">
import type { LogoKind, LogoTone } from '@saas-blueprint/site-kit/logo'
import SiteLogo from '@saas-blueprint/site-kit/components/SiteLogo.vue'
import { logos, palette, type LogoId } from '../brand/logos'

withDefaults(defineProps<{ logo: LogoId; tone?: LogoTone; kind?: LogoKind }>(), { tone: 'light', kind: 'lockup' })
</script>

<template>
  <SiteLogo :logo="logos[logo]" :colors="palette[tone]" :kind="kind" />
</template>

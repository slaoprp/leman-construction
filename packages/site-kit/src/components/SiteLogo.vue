<script setup lang="ts">
import { computed } from 'vue'
import type { LogoColors, LogoDefinition, LogoKind } from '../logo'

const props = defineProps<{ logo: LogoDefinition; colors: LogoColors; kind?: LogoKind }>()
const markup = computed(() => (props.kind === 'icon' ? props.logo.icon(props.colors) : props.logo.lockup(props.colors)))
</script>

<template>
  <span class="site-logo" v-html="markup" />
</template>

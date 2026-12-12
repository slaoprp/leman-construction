<script setup lang="ts">
import { computed } from 'vue'
import { frenchNumber } from '../content'

const props = defineProps<{ value: number }>()
const isYear = computed(() => props.value > 1000)
</script>

<template>
  <span :data-count="String(value)" :data-raw="isYear ? '' : undefined">{{ frenchNumber(value) }}</span>
</template>

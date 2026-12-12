<script setup lang="ts">
withDefaults(defineProps<{ label: string; href?: string; tone?: string; hasDot?: boolean }>(), {
  href: '#contact',
  tone: '',
  hasDot: false,
})
</script>

<template>
  <a :class="['btn', tone]" :href="href"><span v-if="hasDot" class="dt"></span>{{ label }}<span class="ar">↗</span></a>
</template>

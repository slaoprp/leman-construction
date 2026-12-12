<script setup lang="ts">
withDefaults(defineProps<{ label: string; href?: string; tone?: string }>(), { href: '#contact', tone: '' })
</script>

<template>
  <a :class="['btn', tone]" :href="href"><i>↗</i>{{ label }}</a>
</template>

<script setup lang="ts">
import { findExercise } from '@repo/exercises';

const route = useRoute();
const exercise = findExercise(String(route.params.slug));
if (!exercise) throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true });
</script>

<template>
  <div class="space-y-6">
    <h1 class="h2">{{ exercise.title }}</h1>
    <div class="grid gap-6 lg:grid-cols-2">
      <component :is="`react-${exercise.slug}`" class="min-w-0" />
      <component :is="`svelte-${exercise.slug}`" class="min-w-0" />
    </div>
  </div>
</template>

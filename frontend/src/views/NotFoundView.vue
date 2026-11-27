<script setup>
import EmptyState from '@/components/EmptyState.vue';
</script>

<template>
    <div class="card">
        <EmptyState icon="🧭" title="Page not found" message="The page you are looking for does not exist." />
        <p class="center"><RouterLink to="/students" class="btn btn--primary">Go to Students</RouterLink></p>
    </div>
</template>

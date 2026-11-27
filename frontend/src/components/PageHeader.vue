<script setup>
defineProps({
    title: { type: String, required: true },
    description: { type: String, default: '' },
    stat: { type: String, default: '' },
});
</script>

<template>
    <div class="page-header">
        <div>
            <h1 class="page-header__title">{{ title }}</h1>
            <p v-if="description" class="page-header__desc">{{ description }}</p>
        </div>
        <span v-if="stat" class="badge">{{ stat }}</span>
    </div>
</template>

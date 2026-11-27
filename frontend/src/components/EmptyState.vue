<script setup>
defineProps({
    title: { type: String, required: true },
    message: { type: String, default: '' },
    icon: { type: String, default: '📭' },
});
</script>

<template>
    <div class="empty">
        <div class="empty__icon" aria-hidden="true">{{ icon }}</div>
        <p class="empty__title">{{ title }}</p>
        <p v-if="message" class="empty__message">{{ message }}</p>
    </div>
</template>

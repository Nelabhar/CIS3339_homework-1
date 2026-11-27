<script setup>
defineProps({
    type: { type: String, default: 'info', validator: (v) => ['info', 'success', 'error'].includes(v) },
    message: { type: String, default: '' },
});
</script>

<template>
    <div v-if="message" class="status" :class="`status--${type}`" :role="type === 'error' ? 'alert' : 'status'">
        {{ message }}
    </div>
</template>

<script setup>
defineProps({
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    headingId: { type: String, default: '' },
});
</script>

<template>
    <section class="card" :aria-labelledby="headingId || undefined">
        <header class="card__header">
            <div>
                <h2 :id="headingId || undefined" class="card__title">{{ title }}</h2>
                <p v-if="subtitle" class="card__subtitle">{{ subtitle }}</p>
            </div>
            <div v-if="$slots.actions" class="card__actions"><slot name="actions" /></div>
        </header>
        <div class="card__body"><slot /></div>
    </section>
</template>

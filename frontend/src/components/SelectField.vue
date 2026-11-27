<script setup>
import { useId } from 'vue';

const model = defineModel({ type: String, default: '' });

defineProps({
    label: { type: String, required: true },
    placeholder: { type: String, required: true },
    // [{ value, label }]
    options: { type: Array, required: true },
    error: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
});

const id = useId();
</script>

<template>
    <div class="field" :class="{ 'field--invalid': error }">
        <label :for="id" class="field__label">
            {{ label }}<span v-if="required" class="field__required" aria-hidden="true"> *</span>
        </label>
        <select
            :id="id"
            v-model="model"
            class="input select"
            :disabled="disabled"
            :required="required"
            :aria-invalid="error ? 'true' : 'false'"
            :aria-describedby="error ? `${id}-error` : undefined"
        >
            <option value="">{{ placeholder }}</option>
            <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
        <p v-if="error" :id="`${id}-error`" class="field__error">{{ error }}</p>
    </div>
</template>

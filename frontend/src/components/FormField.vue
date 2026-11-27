<script setup>
import { computed, useId } from 'vue';

const model = defineModel({ type: String, default: '' });

const props = defineProps({
    label: { type: String, required: true },
    type: { type: String, default: 'text' },
    placeholder: { type: String, default: '' },
    error: { type: String, default: '' },
    hint: { type: String, default: '' },
    required: { type: Boolean, default: false },
    inputmode: { type: String, default: undefined },
    autocomplete: { type: String, default: 'off' },
    maxlength: { type: Number, default: undefined },
});

const id = useId();
const describedBy = computed(() => {
    if (props.error) return `${id}-error`;
    if (props.hint) return `${id}-hint`;
    return undefined;
});
</script>

<template>
    <div class="field" :class="{ 'field--invalid': error }">
        <label :for="id" class="field__label">
            {{ label }}<span v-if="required" class="field__required" aria-hidden="true"> *</span>
        </label>
        <input
            :id="id"
            v-model="model"
            class="input"
            :type="type"
            :placeholder="placeholder"
            :required="required"
            :inputmode="inputmode"
            :autocomplete="autocomplete"
            :maxlength="maxlength"
            :aria-invalid="error ? 'true' : 'false'"
            :aria-describedby="describedBy"
        />
        <p v-if="error" :id="`${id}-error`" class="field__error">{{ error }}</p>
        <p v-else-if="hint" :id="`${id}-hint`" class="field__hint">{{ hint }}</p>
    </div>
</template>

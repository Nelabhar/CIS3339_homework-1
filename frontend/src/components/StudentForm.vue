<script setup>
import { computed, reactive, ref } from 'vue';
import BaseCard from './BaseCard.vue';
import FormField from './FormField.vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';
import { validateStudent } from '@/services/validation';

const studentStore = useStudentStore();
const notifications = useNotificationStore();

const emptyForm = () => ({ name: '', studentId: '', phone: '', zip: '' });
const form = reactive(emptyForm());
const errors = ref({});
const submitting = ref(false);
const formError = ref('');
const submitted = ref(false);

// Re-validate live once the user has tried to submit.
const liveErrors = computed(() => (submitted.value ? validateStudent(form) : {}));
const fieldError = (field) => errors.value[field] || liveErrors.value[field] || '';

async function onSubmit() {
    submitted.value = true;
    formError.value = '';
    errors.value = validateStudent(form);
    if (Object.keys(errors.value).length) return;

    submitting.value = true;
    try {
        const message = await studentStore.addStudent({
            name: form.name.trim(),
            studentId: form.studentId.trim(),
            phone: form.phone.trim(),
            zip: form.zip.trim(),
        });
        notifications.success(message);
        Object.assign(form, emptyForm());
        submitted.value = false;
        errors.value = {};
    } catch (e) {
        if (e.status === 409) errors.value = { studentId: e.message };
        else if (e.details) errors.value = e.details;
        formError.value = e.message;
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <BaseCard title="Add a Student" subtitle="All fields are required." heading-id="add-student-heading">
        <form class="form" novalidate @submit.prevent="onSubmit">
            <div class="form-grid">
                <FormField v-model="form.name" label="Name" placeholder="e.g. John" required autocomplete="name" :maxlength="100" :error="fieldError('name')" />
                <FormField v-model="form.studentId" label="Student ID" placeholder="e.g. 1001" required inputmode="numeric" :maxlength="10" :error="fieldError('studentId')" />
                <FormField v-model="form.phone" label="Phone" type="tel" placeholder="e.g. 555-1234" required autocomplete="tel" :maxlength="20" :error="fieldError('phone')" />
                <FormField v-model="form.zip" label="ZIP Code" placeholder="e.g. 77001" required inputmode="numeric" autocomplete="postal-code" :maxlength="10" :error="fieldError('zip')" />
            </div>
            <StatusMessage type="error" :message="formError" />
            <div class="form-actions">
                <button type="submit" class="btn btn--primary" :disabled="submitting">
                    {{ submitting ? 'Adding…' : 'Add Student' }}
                </button>
            </div>
        </form>
    </BaseCard>
</template>

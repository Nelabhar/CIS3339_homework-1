<script setup>
import { computed, reactive, ref } from 'vue';
import BaseCard from './BaseCard.vue';
import FormField from './FormField.vue';
import StatusMessage from './StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';
import { validateCourse } from '@/services/validation';

const courseStore = useCourseStore();
const notifications = useNotificationStore();

const emptyForm = () => ({ courseId: '', name: '' });
const form = reactive(emptyForm());
const errors = ref({});
const submitting = ref(false);
const formError = ref('');
const submitted = ref(false);

const liveErrors = computed(() => (submitted.value ? validateCourse(form) : {}));
const fieldError = (field) => errors.value[field] || liveErrors.value[field] || '';

async function onSubmit() {
    submitted.value = true;
    formError.value = '';
    errors.value = validateCourse(form);
    if (Object.keys(errors.value).length) return;

    submitting.value = true;
    try {
        const message = await courseStore.addCourse({ courseId: form.courseId.trim(), name: form.name.trim() });
        notifications.success(message);
        Object.assign(form, emptyForm());
        submitted.value = false;
        errors.value = {};
    } catch (e) {
        if (e.status === 409) errors.value = { courseId: e.message };
        else if (e.details) errors.value = e.details;
        formError.value = e.message;
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <BaseCard title="Add a Course" subtitle="Course IDs are stored in upper case, e.g. CIS 3339." heading-id="add-course-heading">
        <form class="form" novalidate @submit.prevent="onSubmit">
            <div class="form-grid form-grid--course">
                <FormField v-model="form.courseId" label="Course ID" placeholder="e.g. CIS 3339" required :maxlength="20" :error="fieldError('courseId')" />
                <FormField v-model="form.name" label="Course Name" placeholder="e.g. Enterprise Applications Development" required :maxlength="150" :error="fieldError('name')" />
            </div>
            <StatusMessage type="error" :message="formError" />
            <div class="form-actions">
                <button type="submit" class="btn btn--primary" :disabled="submitting">
                    {{ submitting ? 'Adding…' : 'Add Course' }}
                </button>
            </div>
        </form>
    </BaseCard>
</template>

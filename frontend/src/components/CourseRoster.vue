<script setup>
import { computed, ref, watch } from 'vue';
import BaseCard from './BaseCard.vue';
import DataTable from './DataTable.vue';
import EmptyState from './EmptyState.vue';
import LoadingIndicator from './LoadingIndicator.vue';
import SelectField from './SelectField.vue';
import StatusMessage from './StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';

const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();

const selected = ref(enrollmentStore.rosterCourseId);
const error = ref('');

const courseOptions = computed(() =>
    courseStore.sorted.map((c) => ({ value: c.courseId, label: `${c.name} (${c.courseId})` }))
);

const columns = [
    { key: 'name', label: 'Name' },
    { key: 'studentId', label: 'Student ID' },
    { key: 'phone', label: 'Phone' },
    { key: 'zip', label: 'ZIP' },
];

const roster = computed(() => enrollmentStore.roster);

// If the selected course is deleted, reset the dropdown.
watch(courseOptions, (options) => {
    if (selected.value && !options.some((o) => o.value === selected.value)) selected.value = '';
});

function onSubmit() {
    error.value = '';
    if (!selected.value) {
        error.value = 'Select a course.';
        return;
    }
    enrollmentStore.loadRoster(selected.value);
}
</script>

<template>
    <BaseCard title="Students in Course" heading-id="roster-heading">
        <form class="form roster-form" novalidate @submit.prevent="onSubmit">
            <SelectField
                v-model="selected"
                label="Select Course"
                :placeholder="courseStore.loading ? 'Loading courses…' : '-- Select Course --'"
                :options="courseOptions"
                :disabled="courseStore.loading"
                :error="error"
                required
            />
            <button type="submit" class="btn btn--primary" :disabled="enrollmentStore.rosterLoading">List Students</button>
        </form>

        <StatusMessage type="error" :message="enrollmentStore.rosterError" />
        <LoadingIndicator v-if="enrollmentStore.rosterLoading" label="Loading enrolled students…" />
        <template v-else-if="roster">
            <p class="result-summary" aria-live="polite">
                <strong>{{ roster.course.courseId }}</strong> – {{ roster.course.name }}:
                {{ roster.students.length }} student{{ roster.students.length === 1 ? '' : 's' }} enrolled.
            </p>
            <DataTable v-if="roster.students.length" :caption="`Students enrolled in ${roster.course.courseId}`" :columns="columns" :rows="roster.students" />
            <EmptyState v-else icon="🪑" title="No students are enrolled in this course yet." />
        </template>
    </BaseCard>
</template>

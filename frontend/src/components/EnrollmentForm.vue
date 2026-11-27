<script setup>
import { computed, ref } from 'vue';
import BaseCard from './BaseCard.vue';
import SelectField from './SelectField.vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const notifications = useNotificationStore();

const studentId = ref('');
const courseId = ref('');
const errors = ref({});
const formError = ref('');
const submitting = ref(false);

const studentOptions = computed(() =>
    studentStore.sorted.map((s) => ({ value: s.studentId, label: `${s.name} (${s.studentId})` }))
);
const courseOptions = computed(() =>
    courseStore.sorted.map((c) => ({ value: c.courseId, label: `${c.name} (${c.courseId})` }))
);
const loading = computed(() => studentStore.loading || courseStore.loading);
const missingData = computed(
    () => studentStore.loaded && courseStore.loaded && (!studentStore.count || !courseStore.count)
);

async function onSubmit() {
    formError.value = '';
    errors.value = {};
    if (!studentId.value) errors.value.studentId = 'Select a student.';
    if (!courseId.value) errors.value.courseId = 'Select a course.';
    if (Object.keys(errors.value).length) return;

    submitting.value = true;
    try {
        notifications.success(await enrollmentStore.enroll(studentId.value, courseId.value));
        studentId.value = '';
    } catch (e) {
        formError.value = e.message;
        // A student or course may have been removed elsewhere; refresh the dropdowns.
        if (e.status === 404) Promise.all([studentStore.fetchStudents(), courseStore.fetchCourses()]);
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <BaseCard title="Enroll Student in Course" heading-id="enroll-heading">
        <form class="form" novalidate @submit.prevent="onSubmit">
            <div class="form-grid form-grid--course">
                <SelectField
                    v-model="studentId"
                    label="Select Student"
                    :placeholder="studentStore.loading ? 'Loading students…' : '-- Select Student --'"
                    :options="studentOptions"
                    :disabled="loading"
                    :error="errors.studentId"
                    required
                />
                <SelectField
                    v-model="courseId"
                    label="Select Course"
                    :placeholder="courseStore.loading ? 'Loading courses…' : '-- Select Course --'"
                    :options="courseOptions"
                    :disabled="loading"
                    :error="errors.courseId"
                    required
                />
            </div>
            <StatusMessage
                v-if="missingData"
                type="info"
                message="You need at least one student and one course before you can enroll. Add them on the Students and Courses pages."
            />
            <StatusMessage type="error" :message="formError || studentStore.error || courseStore.error" />
            <div class="form-actions">
                <button type="submit" class="btn btn--primary" :disabled="submitting || loading">
                    {{ submitting ? 'Enrolling…' : 'Enroll Student' }}
                </button>
            </div>
        </form>
    </BaseCard>
</template>

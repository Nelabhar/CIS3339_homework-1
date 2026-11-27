<script setup>
import { onMounted } from 'vue';
import PageHeader from '@/components/PageHeader.vue';
import EnrollmentForm from '@/components/EnrollmentForm.vue';
import CourseRoster from '@/components/CourseRoster.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();

onMounted(async () => {
    // Always load fresh lists so the dropdowns reflect the database.
    await Promise.all([studentStore.fetchStudents(), courseStore.fetchCourses()]);
    // Refresh an already-open roster in case students/courses changed on other pages.
    if (enrollmentStore.rosterCourseId && courseStore.courses.some((c) => c.courseId === enrollmentStore.rosterCourseId)) {
        enrollmentStore.loadRoster(enrollmentStore.rosterCourseId);
    } else {
        enrollmentStore.clearRoster();
    }
});
</script>

<template>
    <PageHeader title="Enrollments" description="Enroll students in courses and view each course's roster." />
    <div class="layout-two layout-two--even">
        <EnrollmentForm />
        <CourseRoster />
    </div>
</template>

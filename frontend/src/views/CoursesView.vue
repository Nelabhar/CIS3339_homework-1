<script setup>
import { onMounted } from 'vue';
import PageHeader from '@/components/PageHeader.vue';
import CourseForm from '@/components/CourseForm.vue';
import CourseList from '@/components/CourseList.vue';
import { useCourseStore } from '@/stores/courses';

const courseStore = useCourseStore();

onMounted(() => {
    courseStore.fetchCourses();
});
</script>

<template>
    <PageHeader title="Courses" description="Add new courses, review the course list, and delete courses that are no longer offered." />
    <div class="layout-two">
        <CourseList />
        <CourseForm />
    </div>
</template>

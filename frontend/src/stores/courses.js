import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api } from '@/services/api';
import { useEnrollmentStore } from './enrollments';

// All courses, shared by the Courses view and the Enrollments view (course dropdowns).
export const useCourseStore = defineStore('courses', () => {
    const courses = ref([]);
    const loading = ref(false);
    const loaded = ref(false);
    const error = ref('');

    const count = computed(() => courses.value.length);
    const sorted = computed(() => [...courses.value].sort((a, b) => a.courseId.localeCompare(b.courseId)));

    async function fetchCourses() {
        loading.value = true;
        error.value = '';
        try {
            courses.value = await api.getCourses();
            loaded.value = true;
        } catch (e) {
            error.value = e.message;
        } finally {
            loading.value = false;
        }
    }

    async function addCourse(course) {
        const { course: created, message } = await api.addCourse(course);
        courses.value.push(created);
        return message;
    }

    async function deleteCourse(courseId) {
        const result = await api.deleteCourse(courseId);
        courses.value = courses.value.filter((c) => c.courseId !== courseId);
        useEnrollmentStore().onCourseDeleted(courseId);
        return result;
    }

    return { courses, sorted, count, loading, loaded, error, fetchCourses, addCourse, deleteCourse };
});

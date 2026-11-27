import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/services/api';

// Enrollment actions and the currently displayed course roster.
// Student/course stores notify this store when records are deleted so the roster stays consistent.
export const useEnrollmentStore = defineStore('enrollments', () => {
    const rosterCourseId = ref('');
    const roster = ref(null); // { course, students } or null
    const rosterLoading = ref(false);
    const rosterError = ref('');

    async function enroll(studentId, courseId) {
        const { message } = await api.enroll(studentId, courseId);
        // Keep an open roster for the same course up to date.
        if (roster.value && roster.value.course.courseId === courseId) {
            await loadRoster(courseId);
        }
        return message;
    }

    async function loadRoster(courseId) {
        rosterCourseId.value = courseId;
        rosterLoading.value = true;
        rosterError.value = '';
        try {
            roster.value = await api.getCourseRoster(courseId);
        } catch (e) {
            roster.value = null;
            rosterError.value = e.message;
        } finally {
            rosterLoading.value = false;
        }
    }

    function clearRoster() {
        roster.value = null;
        rosterError.value = '';
    }

    function onStudentDeleted(studentId) {
        if (roster.value) {
            roster.value.students = roster.value.students.filter((s) => s.studentId !== studentId);
        }
    }

    function onCourseDeleted(courseId) {
        if (rosterCourseId.value === courseId) {
            rosterCourseId.value = '';
            clearRoster();
        }
    }

    return {
        rosterCourseId,
        roster,
        rosterLoading,
        rosterError,
        enroll,
        loadRoster,
        clearRoster,
        onStudentDeleted,
        onCourseDeleted,
    };
});

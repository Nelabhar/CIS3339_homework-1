import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api } from '@/services/api';
import { useEnrollmentStore } from './enrollments';

// All students, shared by the Students view and the Enrollments view (student dropdown).
export const useStudentStore = defineStore('students', () => {
    const students = ref([]);
    const loading = ref(false);
    const loaded = ref(false);
    const error = ref('');

    const count = computed(() => students.value.length);
    const sorted = computed(() =>
        [...students.value].sort((a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId))
    );

    async function fetchStudents() {
        loading.value = true;
        error.value = '';
        try {
            students.value = await api.getStudents();
            loaded.value = true;
        } catch (e) {
            error.value = e.message;
        } finally {
            loading.value = false;
        }
    }

    /** Search on the server; does not replace the shared list. */
    function searchStudents(term) {
        return api.getStudents(term);
    }

    async function addStudent(student) {
        const { student: created, message } = await api.addStudent(student);
        students.value.push(created);
        return message;
    }

    async function deleteStudent(studentId) {
        const result = await api.deleteStudent(studentId);
        students.value = students.value.filter((s) => s.studentId !== studentId);
        useEnrollmentStore().onStudentDeleted(studentId);
        return result;
    }

    return { students, sorted, count, loading, loaded, error, fetchStudents, searchStudents, addStudent, deleteStudent };
});

<script setup>
import { onMounted } from 'vue';
import PageHeader from '@/components/PageHeader.vue';
import StudentForm from '@/components/StudentForm.vue';
import StudentSearch from '@/components/StudentSearch.vue';
import { useStudentStore } from '@/stores/students';

const studentStore = useStudentStore();

onMounted(() => {
    studentStore.fetchStudents();
});
</script>

<template>
    <PageHeader
        title="Students"
        description="Add students, look them up, and remove students who are no longer active."
        :stat="studentStore.loaded ? `${studentStore.count} student${studentStore.count === 1 ? '' : 's'} on record` : ''"
    />
    <div class="layout-two">
        <StudentSearch />
        <StudentForm />
    </div>
</template>

<script setup>
import { ref } from 'vue';
import BaseCard from './BaseCard.vue';
import DataTable from './DataTable.vue';
import EmptyState from './EmptyState.vue';
import LoadingIndicator from './LoadingIndicator.vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const notifications = useNotificationStore();

const term = ref('');
const results = ref([]);
const searched = ref(false);
const lastTerm = ref('');
const loading = ref(false);
const error = ref('');
const deleting = ref('');

const columns = [
    { key: 'name', label: 'Name' },
    { key: 'studentId', label: 'Student ID' },
    { key: 'phone', label: 'Phone' },
    { key: 'zip', label: 'ZIP' },
];

async function runSearch(searchTerm) {
    loading.value = true;
    error.value = '';
    try {
        results.value = await studentStore.searchStudents(searchTerm);
        lastTerm.value = searchTerm;
        searched.value = true;
    } catch (e) {
        error.value = e.message;
    } finally {
        loading.value = false;
    }
}

function onSearch() {
    const value = term.value.trim();
    if (!value) {
        error.value = 'Enter a name or student ID to search.';
        return;
    }
    runSearch(value);
}

function showAll() {
    term.value = '';
    runSearch('');
}

async function onDelete(student) {
    if (!window.confirm(`Delete student ${student.name} (${student.studentId})? Their enrollments will also be removed.`)) return;
    deleting.value = student.studentId;
    try {
        const { message, removedEnrollments } = await studentStore.deleteStudent(student.studentId);
        results.value = results.value.filter((s) => s.studentId !== student.studentId);
        notifications.success(removedEnrollments ? `${message} ${removedEnrollments} enrollment(s) removed.` : message);
    } catch (e) {
        notifications.error(e.message);
        if (e.status === 404) results.value = results.value.filter((s) => s.studentId !== student.studentId);
    } finally {
        deleting.value = '';
    }
}
</script>

<template>
    <BaseCard title="Search for a Student" subtitle="Search by full or partial name, or by exact student ID." heading-id="search-student-heading">
        <form class="search-bar" role="search" @submit.prevent="onSearch">
            <label for="student-search" class="sr-only">Student name or ID</label>
            <input id="student-search" v-model="term" type="search" class="input" placeholder="e.g. John or 1001" autocomplete="off" />
            <button type="submit" class="btn btn--primary" :disabled="loading">Search</button>
            <button type="button" class="btn btn--secondary" :disabled="loading" @click="showAll">Show All</button>
        </form>

        <StatusMessage type="error" :message="error" />
        <LoadingIndicator v-if="loading" label="Searching students…" />

        <template v-else-if="searched">
            <p class="result-summary" aria-live="polite">
                {{ results.length }} student{{ results.length === 1 ? '' : 's' }} found{{ lastTerm ? ` for “${lastTerm}”` : '' }}.
            </p>
            <DataTable v-if="results.length" caption="Student search results" :columns="columns" :rows="results">
                <template #actions="{ row }">
                    <button
                        type="button"
                        class="btn btn--danger btn--sm"
                        :disabled="deleting === row.studentId"
                        :aria-label="`Delete student ${row.name}`"
                        @click="onDelete(row)"
                    >
                        {{ deleting === row.studentId ? 'Deleting…' : 'Delete' }}
                    </button>
                </template>
            </DataTable>
            <EmptyState v-else icon="🔍" title="Cannot find the student." message="Check the spelling or try another name or ID." />
        </template>
    </BaseCard>
</template>

<script setup>
import { ref } from 'vue';
import BaseCard from './BaseCard.vue';
import DataTable from './DataTable.vue';
import EmptyState from './EmptyState.vue';
import LoadingIndicator from './LoadingIndicator.vue';
import StatusMessage from './StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';

const courseStore = useCourseStore();
const notifications = useNotificationStore();
const deleting = ref('');

const columns = [
    { key: 'courseId', label: 'Course ID' },
    { key: 'name', label: 'Course Name' },
];

async function onDelete(course) {
    if (!window.confirm(`Delete course ${course.courseId}? All enrollments in this course will also be removed.`)) return;
    deleting.value = course.courseId;
    try {
        const { message, removedEnrollments } = await courseStore.deleteCourse(course.courseId);
        notifications.success(removedEnrollments ? `${message} ${removedEnrollments} enrollment(s) removed.` : message);
    } catch (e) {
        notifications.error(e.message);
        if (e.status === 404) courseStore.fetchCourses();
    } finally {
        deleting.value = '';
    }
}
</script>

<template>
    <BaseCard title="Courses List" :subtitle="`${courseStore.count} course${courseStore.count === 1 ? '' : 's'}`" heading-id="course-list-heading">
        <template #actions>
            <button type="button" class="btn btn--secondary" :disabled="courseStore.loading" @click="courseStore.fetchCourses()">
                {{ courseStore.loading ? 'Loading…' : 'List Courses' }}
            </button>
        </template>

        <StatusMessage type="error" :message="courseStore.error" />
        <LoadingIndicator v-if="courseStore.loading && !courseStore.loaded" label="Loading courses…" />
        <DataTable v-else-if="courseStore.count" caption="All courses" :columns="columns" :rows="courseStore.sorted">
            <template #actions="{ row }">
                <button
                    type="button"
                    class="btn btn--danger btn--sm"
                    :disabled="deleting === row.courseId"
                    :aria-label="`Delete course ${row.courseId}`"
                    @click="onDelete(row)"
                >
                    {{ deleting === row.courseId ? 'Deleting…' : 'Delete' }}
                </button>
            </template>
        </DataTable>
        <EmptyState v-else-if="courseStore.loaded" icon="📚" title="No courses yet." message="Add a course using the form." />
    </BaseCard>
</template>

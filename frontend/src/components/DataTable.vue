<script setup>
// Generic accessible table. Columns: [{ key, label }]. Optional per-row actions via the "actions" slot.
defineProps({
    caption: { type: String, required: true },
    columns: { type: Array, required: true },
    rows: { type: Array, required: true },
    rowKey: { type: String, default: 'id' },
});
</script>

<template>
    <div class="table-wrap">
        <table class="table">
            <caption class="sr-only">{{ caption }}</caption>
            <thead>
                <tr>
                    <th v-for="col in columns" :key="col.key" scope="col">{{ col.label }}</th>
                    <th v-if="$slots.actions" scope="col" class="table__actions-col">Action</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="row in rows" :key="row[rowKey]">
                    <td v-for="col in columns" :key="col.key" :data-label="col.label">{{ row[col.key] }}</td>
                    <td v-if="$slots.actions" data-label="Action" class="table__actions-col">
                        <slot name="actions" :row="row" />
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

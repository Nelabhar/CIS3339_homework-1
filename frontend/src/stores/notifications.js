import { defineStore } from 'pinia';
import { ref } from 'vue';

// App-wide toast notifications, used by every view.
export const useNotificationStore = defineStore('notifications', () => {
    const items = ref([]);
    let nextId = 1;

    function notify(message, type = 'success', timeout = 4000) {
        const id = nextId++;
        items.value.push({ id, message, type });
        if (timeout) setTimeout(() => dismiss(id), timeout);
        return id;
    }

    function dismiss(id) {
        items.value = items.value.filter((item) => item.id !== id);
    }

    const success = (message) => notify(message, 'success');
    const error = (message) => notify(message, 'error', 6000);

    return { items, notify, dismiss, success, error };
});

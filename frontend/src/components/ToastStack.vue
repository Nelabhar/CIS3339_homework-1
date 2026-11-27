<script setup>
import { useNotificationStore } from '@/stores/notifications';

const notifications = useNotificationStore();
</script>

<template>
    <div class="toast-stack" aria-live="polite" aria-atomic="false">
        <TransitionGroup name="toast">
            <div
                v-for="item in notifications.items"
                :key="item.id"
                class="toast"
                :class="`toast--${item.type}`"
                :role="item.type === 'error' ? 'alert' : 'status'"
            >
                <span class="toast__icon" aria-hidden="true">{{ item.type === 'error' ? '⚠' : '✓' }}</span>
                <span class="toast__message">{{ item.message }}</span>
                <button type="button" class="toast__close" aria-label="Dismiss notification" @click="notifications.dismiss(item.id)">
                    ×
                </button>
            </div>
        </TransitionGroup>
    </div>
</template>

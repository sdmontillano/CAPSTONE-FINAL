import { ref } from "vue";

export interface ToastOptions {
  title: string;
  message?: string;
  type?: "success" | "error" | "warning" | "info";
  duration?: number;
}

const toasts = ref<Array<ToastOptions & { id: number; show: boolean }>>([]);
let toastId = 0;

export function useToast() {
  const showToast = (options: ToastOptions) => {
    const id = toastId++;
    const toast = {
      ...options,
      id,
      show: true,
      duration: options.duration || 3000,
    };

    toasts.value.push(toast);

    // Auto-remove after duration
    setTimeout(() => {
      removeToast(id);
    }, toast.duration + 300); // Add 300ms for animation
  };

  const removeToast = (id: number) => {
    const index = toasts.value.findIndex((t) => t.id === id);
    if (index > -1) {
      toasts.value[index].show = false;
      setTimeout(() => {
        toasts.value.splice(index, 1);
      }, 300); // Wait for animation
    }
  };

  const success = (title: string, message?: string, duration?: number) => {
    showToast({ title, message, type: "success", duration });
  };

  const error = (title: string, message?: string, duration?: number) => {
    showToast({ title, message, type: "error", duration });
  };

  const warning = (title: string, message?: string, duration?: number) => {
    showToast({ title, message, type: "warning", duration });
  };

  const info = (title: string, message?: string, duration?: number) => {
    showToast({ title, message, type: "info", duration });
  };

  return {
    toasts,
    showToast,
    removeToast,
    success,
    error,
    warning,
    info,
  };
}

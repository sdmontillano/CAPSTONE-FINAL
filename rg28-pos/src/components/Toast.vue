<template>
	<Transition name="toast">
		<div
			v-if="visible"
			class="fixed top-4 right-4 z-50 max-w-md bg-white rounded-lg shadow-lg border overflow-hidden"
			:class="typeClasses"
		>
			<div class="flex items-start p-4">
				<div class="flex-shrink-0">
					<svg
						v-if="type === 'success'"
						class="h-6 w-6 text-green-400"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
						/>
					</svg>
					<svg
						v-else-if="type === 'error'"
						class="h-6 w-6 text-red-400"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
						/>
					</svg>
					<svg
						v-else-if="type === 'warning'"
						class="h-6 w-6 text-yellow-400"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
						/>
					</svg>
					<svg
						v-else
						class="h-6 w-6 text-blue-400"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
						/>
					</svg>
				</div>
				<div class="ml-3 flex-1">
					<p class="text-sm font-medium text-gray-900">
						{{ title }}
					</p>
					<p v-if="message" class="mt-1 text-sm text-gray-500">
						{{ message }}
					</p>
				</div>
				<div class="ml-4 flex-shrink-0 flex">
					<button
						@click="close"
						class="inline-flex text-gray-400 hover:text-gray-500 focus:outline-none"
					>
						<span class="sr-only">Close</span>
						<svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
							<path
								fill-rule="evenodd"
								d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
								clip-rule="evenodd"
							/>
						</svg>
					</button>
				</div>
			</div>
		</div>
	</Transition>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from "vue";

const props = defineProps<{
	title: string;
	message?: string;
	type?: "success" | "error" | "warning" | "info";
	duration?: number;
	show: boolean;
}>();

const emit = defineEmits<{
	(e: "close"): void;
}>();

const visible = ref(props.show);
let timer: NodeJS.Timeout | null = null;

const typeClasses = {
	success: "border-green-400",
	error: "border-red-400",
	warning: "border-yellow-400",
	info: "border-blue-400",
}[props.type || "info"];

const close = () => {
	visible.value = false;
	if (timer) {
		clearTimeout(timer);
	}
	emit("close");
};

watch(
	() => props.show,
	(newVal) => {
		visible.value = newVal;
		if (newVal && props.duration) {
			if (timer) {
				clearTimeout(timer);
			}
			timer = setTimeout(() => {
				close();
			}, props.duration);
		}
	},
);

onMounted(() => {
	if (props.show && props.duration) {
		timer = setTimeout(() => {
			close();
		}, props.duration);
	}
});
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
	transition: all 0.3s ease;
}

.toast-enter-from {
	transform: translateX(100%);
	opacity: 0;
}

.toast-leave-to {
	transform: translateX(100%);
	opacity: 0;
}
</style>

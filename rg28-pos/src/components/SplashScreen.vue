<template>
	<transition name="fade">
		<div
			v-if="isVisible"
			class="fixed inset-0 bg-white z-50 flex items-center justify-center"
		>
			<div class="text-center">
				<!-- Simple Logo -->
				<h1 class="text-6xl font-bold text-blue-600 mb-4">RG28</h1>
				<p class="text-gray-600 mb-8">Motors</p>

				<!-- Simple Loading Spinner -->
				<div class="flex justify-center">
					<div
						class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"
					></div>
				</div>
			</div>
		</div>
	</transition>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";

const isVisible = ref(true);

defineExpose({
	hide: () => {
		isVisible.value = false;
	},
});

onMounted(() => {
	// Auto-hide after 1.5 seconds as fallback
	setTimeout(() => {
		isVisible.value = false;
	}, 1500);
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
	transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
	opacity: 0;
}

@keyframes spin {
	to {
		transform: rotate(360deg);
	}
}

.animate-spin {
	animation: spin 1s linear infinite;
}
</style>


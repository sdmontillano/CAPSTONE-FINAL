<template>
	<transition name="fade">
		<div
			v-if="isLoading"
			class="fixed top-0 left-0 right-0 z-50 h-1 bg-blue-200"
		>
			<div
				class="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 transition-all duration-300 ease-out"
				:style="{ width: progress + '%' }"
			></div>
		</div>
	</transition>
</template>

<script setup lang="ts">
import { ref } from "vue";

const isLoading = ref(false);
const progress = ref(0);
let progressInterval: any = null;

const start = () => {
	isLoading.value = true;
	progress.value = 0;

	// Simulate loading progress
	progressInterval = setInterval(() => {
		if (progress.value < 90) {
			progress.value += Math.random() * 10;
		}
	}, 200);
};

const finish = () => {
	progress.value = 100;
	setTimeout(() => {
		isLoading.value = false;
		progress.value = 0;
		if (progressInterval) {
			clearInterval(progressInterval);
			progressInterval = null;
		}
	}, 300);
};

const fail = () => {
	progress.value = 100;
	setTimeout(() => {
		isLoading.value = false;
		progress.value = 0;
		if (progressInterval) {
			clearInterval(progressInterval);
			progressInterval = null;
		}
	}, 300);
};

defineExpose({
	start,
	finish,
	fail,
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
</style>


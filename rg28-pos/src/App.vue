<template>
	<div>
		<!-- Splash Screen -->
		<SplashScreen ref="splashScreen" />

		<!-- Loading Bar for Navigation -->
		<LoadingBar ref="loadingBar" />

		<!-- Main Content -->
		<router-view />
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, provide } from "vue";
import { useRouter } from "vue-router";
import SplashScreen from "./components/SplashScreen.vue";
import LoadingBar from "./components/LoadingBar.vue";
import { userResource } from "./data/user";

const router = useRouter();
const splashScreen = ref<any>(null);
const loadingBar = ref<any>(null);

// Provide loading bar to child components
provide("loadingBar", loadingBar);

// Handle navigation loading
router.beforeEach((to, from, next) => {
	if (from.name) {
		// Only show loading bar if not coming from initial load
		loadingBar.value?.start();
	}
	next();
});

router.afterEach(() => {
	loadingBar.value?.finish();
});

router.onError(() => {
	loadingBar.value?.fail();
});

onMounted(async () => {
	try {
		if (!userResource.data) {
			await userResource.fetch();
		}
	} catch (error) {
		console.log("No active session");
	} finally {
		setTimeout(() => {
			splashScreen.value?.hide();
		}, 1500);
	}
});
</script>

<style>
/* Global Responsive Styles */
* {
	box-sizing: border-box;
}

/* Make tables responsive */
.overflow-x-auto {
	-webkit-overflow-scrolling: touch;
}

/* Ensure images are responsive */
img {
	max-width: 100%;
	height: auto;
}

/* Mobile-first button improvements */
button,
.button,
[role="button"] {
	-webkit-tap-highlight-color: transparent;
	touch-action: manipulation;
}

/* Improve touch targets on mobile */
@media (max-width: 768px) {
	button,
	a,
	input,
	select,
	textarea {
		min-height: 44px;
		min-width: 44px;
	}

	/* Better spacing for mobile */
	body {
		font-size: 14px;
	}

	h1 {
		font-size: 1.75rem;
	}

	h2 {
		font-size: 1.5rem;
	}

	h3 {
		font-size: 1.25rem;
	}
}

/* Smooth scrolling */
html {
	scroll-behavior: smooth;
}

/* Prevent horizontal overflow */
body,
#app {
	overflow-x: hidden;
	max-width: 100vw;
}
</style>

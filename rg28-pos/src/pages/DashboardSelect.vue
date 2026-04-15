<template>
	<div class="min-h-screen bg-gray-50 flex items-center justify-center">
		<div class="max-w-md w-full mx-auto px-4">
			<div class="text-center">
				<div
					class="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4"
				>
					<span class="text-white font-bold text-2xl">R</span>
				</div>
				<h1 class="text-3xl font-bold text-gray-900 mb-4">RG28 Motors</h1>

				<div v-if="loading" class="mb-8">
					<p class="text-gray-600">Loading your profile...</p>
					<div class="mt-4 flex justify-center">
						<div
							class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"
						></div>
					</div>
				</div>

				<div v-else-if="error" class="mb-8">
					<p class="text-red-600 mb-4">{{ error }}</p>
					<Button @click="session.logout.submit()" variant="solid"> Logout </Button>
				</div>

				<div v-else>
					<p class="text-gray-600 mb-4">
						Welcome, <span class="font-semibold">{{ userName }}</span
						>!
					</p>
					<p class="text-sm text-gray-500 mb-8">Choose your dashboard</p>

					<div class="space-y-4">
						<Button
							@click="goToCustomer"
							variant="solid"
							class="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 text-lg font-semibold"
						>
							Customer Portal
						</Button>

						<Button
							v-if="canAccessAdmin || canAccessPOS"
							@click="goToAdmin"
							variant="outline"
							class="w-full border-blue-600 text-blue-600 hover:bg-blue-50 py-4 text-lg font-semibold"
						>
							Admin Dashboard
						</Button>

						<p v-else class="text-xs text-gray-500 italic">
							Admin access requires appropriate permissions
						</p>
					</div>

					<div class="mt-8 space-y-2">
						<Button @click="goToHome" variant="outline" size="sm">
							Back to Home
						</Button>
						<br />
						<Button @click="session.logout.submit()" size="sm"> Logout </Button>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { session } from "@/data/session";
import { useRole } from "@/composables/auth/useRole";

const router = useRouter();
const { initializeRole, userName, canAccessAdmin, canAccessPOS } = useRole();

const loading = ref(true);
const error = ref(null);

onMounted(async () => {
	try {
		// Initialize roles from Frappe
		initializeRole();

		// Wait a moment for role initialization
		await new Promise((resolve) => setTimeout(resolve, 500));
	} catch (err) {
		console.error("Error initializing role:", err);
		error.value = "An error occurred. Please try logging in again.";
	} finally {
		loading.value = false;
	}
});

const goToCustomer = () => {
	router.push({ name: "CustomerHome" });
};

const goToAdmin = () => {
	if (canAccessAdmin.value || canAccessPOS.value) {
		router.push({ name: "AdminDashboard" });
	}
};

const goToHome = () => {
	router.push({ name: "Home" });
};
</script>

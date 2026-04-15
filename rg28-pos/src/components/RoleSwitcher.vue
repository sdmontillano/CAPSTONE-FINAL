<template>
	<!-- Only show in development mode for testing purposes -->
	<div
		v-if="isDevelopment"
		class="fixed bottom-4 right-4 z-50 bg-white rounded-lg shadow-lg p-4 border border-yellow-400"
	>
		<div class="flex items-center mb-2">
			<span class="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded font-medium mr-2">
				DEV MODE
			</span>
			<h4 class="text-sm font-medium text-gray-700">Role Info</h4>
		</div>
		<div class="space-y-1 text-xs">
			<p class="text-gray-700">
				<span class="font-medium">Current Role:</span> {{ currentRole || "Loading..." }}
			</p>
			<p class="text-gray-700">
				<span class="font-medium">User:</span> {{ userEmail || "N/A" }}
			</p>
			<p class="text-gray-700 mt-2">
				<span class="font-medium">Frappe Roles:</span>
			</p>
			<ul class="list-disc list-inside text-gray-600 ml-2">
				<li v-for="role in userRoles" :key="role" class="text-xs">{{ role }}</li>
			</ul>
		</div>
		<div class="mt-3 pt-3 border-t space-y-2">
			<p class="text-xs text-gray-500 italic">Roles are determined by Frappe permissions</p>
			<Button @click="navigateToCustomer" variant="outline" size="sm" class="w-full">
				Go to Customer View
			</Button>
			<Button
				@click="navigateToAdmin"
				variant="outline"
				size="sm"
				class="w-full"
				:disabled="!canAccessAdmin && !canAccessPOS"
			>
				Go to Admin Dashboard
			</Button>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useRole } from "@/composables/auth/useRole";

const router = useRouter();
const { currentRole, userRoles, userEmail, canAccessAdmin, canAccessPOS } = useRole();

// Only show in development mode
const isDevelopment = import.meta.env.DEV;

const navigateToCustomer = () => {
	router.push({ name: "CustomerHome" });
};

const navigateToAdmin = () => {
	if (canAccessAdmin.value || canAccessPOS.value) {
		router.push({ name: "AdminDashboard" });
	}
};
</script>

<template>
	<div class="min-h-screen bg-gray-100 flex flex-col">
		<!-- Header -->
		<header class="bg-white shadow-sm border-b">
			<div class="px-4 sm:px-6 py-4">
				<div
					class="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0"
				>
					<div
						class="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full lg:w-auto"
					>
						<h1 class="text-xl sm:text-2xl font-bold text-gray-800">
							RG28 Retail System
						</h1>

						<div class="md:hidden w-full">
							<select
								:value="currentRoute"
								@change="navigateTo($event.target.value)"
								class="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-sm"
							>
								<option
									v-for="tab in availableTabs"
									:key="tab.id"
									:value="tab.route"
								>
									{{ tab.name }}
								</option>
							</select>
						</div>

						<nav class="hidden md:flex space-x-2 lg:space-x-6">
							<router-link
								v-for="tab in availableTabs"
								:key="tab.id"
								:to="tab.route"
								:class="[
									'px-2 lg:px-3 py-2 rounded-md text-sm font-medium',
									currentRoute === tab.route
										? 'bg-blue-100 text-blue-700'
										: 'text-gray-500 hover:text-gray-700',
								]"
							>
								{{ tab.name }}
							</router-link>
						</nav>
					</div>
					<div class="flex items-center justify-between w-full lg:w-auto space-x-4">
						<div class="flex items-center space-x-3">
							<div class="text-right hidden sm:block">
								<p class="text-sm font-medium text-gray-800">{{ displayName }}</p>
								<p class="text-xs text-gray-500">{{ userEmail }}</p>
							</div>
							<span
								:class="[
									'px-2 py-1 rounded-full text-xs font-medium',
									roleBadge.color,
								]"
							>
								{{ roleBadge.text }}
							</span>
						</div>
						<Button @click="logout" variant="outline" size="sm"> Logout </Button>
					</div>
				</div>
			</div>
		</header>

		<!-- Main Content -->
		<div class="flex-1 p-4 sm:p-6">
			<router-view />
		</div>

		<!-- Toast Notifications -->
		<div class="fixed top-4 right-4 z-50 space-y-2" style="max-width: 400px; width: 100%">
			<Toast
				v-for="toast in toasts"
				:key="toast.id"
				:title="toast.title"
				:message="toast.message"
				:type="toast.type"
				:show="toast.show"
				:duration="toast.duration"
				@close="() => removeToast(toast.id)"
			/>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useRole } from "@/composables/auth/useRole";
import { useToast } from "@/composables/useToast";
import Toast from "@/components/Toast.vue";
import { Button } from "frappe-ui";

const router = useRouter();
const route = useRoute();
const { toasts, removeToast } = useToast();

// Initialize role-based access
const {
	userName,
	userEmail,
	isAdmin,
	isCashier,
	canAccessAdmin,
	canManageInventory,
	canManageCustomers,
	canViewReports,
	canManageLoyalty,
	initializeRole,
} = useRole();

initializeRole();

const currentRoute = computed(() => route.path);

const displayName = computed(() => {
	return userName.value || userEmail.value || "User";
});

const roleBadge = computed(() => {
	if (isAdmin.value) {
		return { text: "Administrator", color: "bg-purple-100 text-purple-800" };
	} else if (isCashier.value) {
		return { text: "Cashier", color: "bg-green-100 text-green-800" };
	} else if (canAccessAdmin.value) {
		return { text: "Manager", color: "bg-blue-100 text-blue-800" };
	}
	return { text: "Staff", color: "bg-gray-100 text-gray-800" };
});

const availableTabs = computed(() => {
	const tabs = [{ id: "dashboard", name: "Dashboard", route: "/admin", permission: true }];

	if (canAccessAdmin.value || isCashier.value) {
		tabs.push({ id: "sales", name: "Sales", route: "/admin/sales", permission: true });
	}

	if (canAccessAdmin.value || isCashier.value) {
		tabs.push({
			id: "cashier",
			name: "Cashier / POS",
			route: "/admin/cashier",
			permission: true,
		});
	}

	if (canManageInventory.value) {
		tabs.push({
			id: "inventory",
			name: "Inventory",
			route: "/admin/inventory",
			permission: true,
		});
	}

	if (canManageCustomers.value) {
		tabs.push({
			id: "customers",
			name: "Customers",
			route: "/admin/customers",
			permission: true,
		});
	}

	if (canManageLoyalty.value) {
		tabs.push({
			id: "loyalty",
			name: "Loyalty Program",
			route: "/admin/loyalty",
			permission: true,
		});
	}

	if (canViewReports.value) {
		tabs.push({ id: "reports", name: "Reports", route: "/admin/reports", permission: true });
	}

	if (isAdmin.value) {
		tabs.push({
			id: "settings",
			name: "Settings",
			route: "/admin/settings",
			permission: true,
		});
	}

	return tabs.filter((tab) => tab.permission);
});

const navigateTo = (route: string) => {
	router.push(route);
};

const logout = () => {
	window.location.href = "/api/method/logout";
};
</script>

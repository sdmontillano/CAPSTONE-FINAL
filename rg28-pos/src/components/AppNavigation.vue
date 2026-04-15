<template>
	<header class="bg-white border-b border-gray-200 shadow-sm">
		<div class="container mx-auto px-2 sm:px-4">
			<div class="py-3 sm:py-4 flex justify-between items-center">
				<div v-if="!isAdminMode" class="flex items-center gap-2 sm:gap-4 flex-shrink-0">
					<router-link to="/" class="text-2xl font-bold text-gray-900">
						RG28 Motors
					</router-link>
				</div>

				<template v-else>
					<div class="flex items-center gap-2 sm:gap-4 flex-shrink-0">
						<router-link to="/" class="text-2xl font-bold text-gray-900">
							RG28 Retail
						</router-link>
					</div>

					<!-- Desktop Navigation -->
					<nav class="hidden lg:flex space-x-2 lg:space-x-4 flex-1 justify-center">
						<router-link
							v-for="tab in availableTabs"
							:key="tab.id"
							:to="tab.route"
							:class="[
								'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all',
								activeTab === tab.id
									? 'bg-blue-100 text-blue-700'
									: 'text-gray-500 hover:text-gray-700 hover:bg-gray-100',
							]"
						>
							<component :is="tab.icon" class="w-5 h-5" />
							<span v-if="activeTab === tab.id">{{ tab.name }}</span>
						</router-link>
					</nav>
				</template>

				<!-- Search Bar (Customer Mode) -->
				<div
					v-if="!isAdminMode"
					class="relative w-full max-w-md mx-2 sm:mx-4 lg:mx-8 hidden sm:block"
				>
					<input
						type="text"
						placeholder="Search in RG28 Motors"
						class="px-4 py-2.5 pr-12 rounded-lg border-2 border-gray-200 text-gray-800 w-full focus:outline-none focus:border-blue-500 transition"
						v-model="searchQuery"
						@input="handleSearchInput"
						@focus="handleSearchFocus"
						@keydown.enter="handleSearchSubmit"
						@keydown.down.prevent="navigateSuggestions('down')"
						@keydown.up.prevent="navigateSuggestions('up')"
						@keydown.esc="closeSuggestions"
					/>
					<button
						@click="handleSearchSubmit"
						class="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white p-1.5 rounded transition"
					>
						<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
							></path>
						</svg>
					</button>

					<div
						v-if="
							showSuggestions &&
							(searchSuggestions.length > 0 || searchQuery.length > 0)
						"
						class="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-[500px] overflow-y-auto z-50"
					>
						<div v-if="searchSuggestions.length > 0">
							<div
								v-for="(suggestion, index) in searchSuggestions"
								:key="suggestion.sku"
								@click="selectSuggestion(suggestion)"
								@mouseenter="selectedSuggestionIndex = index"
								class="flex items-center gap-3 px-4 py-2.5 cursor-pointer transition"
								:class="
									selectedSuggestionIndex === index
										? 'bg-blue-50'
										: 'hover:bg-gray-50'
								"
							>
								<svg
									class="h-4 w-4 text-gray-400 flex-shrink-0"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
									></path>
								</svg>
								<img
									:src="suggestion.product_image || placeholderImage"
									:alt="suggestion.name1"
									class="w-10 h-10 object-cover rounded border border-gray-200 flex-shrink-0"
									@error="(e) => (e.target.src = placeholderImage)"
								/>
								<div class="flex-1 min-w-0">
									<div
										class="font-medium text-gray-900 text-sm truncate"
										v-html="highlightMatch(suggestion.name1)"
									></div>
									<div class="text-xs text-gray-500">
										in {{ suggestion.category }}
									</div>
								</div>
								<div class="text-sm font-semibold text-blue-600 flex-shrink-0">
									₱{{ suggestion.price?.toFixed(2) }}
								</div>
								<svg
									class="h-4 w-4 text-gray-300 flex-shrink-0"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M9 5l7 7-7 7"
									></path>
								</svg>
							</div>

							<div
								v-if="searchQuery && searchSuggestions.length >= 8"
								@click="handleSearchSubmit"
								class="border-t border-gray-100 px-4 py-3 text-center text-sm text-blue-600 hover:bg-blue-50 cursor-pointer font-medium transition"
							>
								View all results for "{{ searchQuery }}" →
							</div>
						</div>

						<div
							v-else-if="searchQuery.length > 0"
							class="px-4 py-6 text-center text-gray-500"
						>
							<svg
								class="h-12 w-12 mx-auto mb-2 text-gray-300"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
								></path>
							</svg>
							<p class="text-sm">No products found for "{{ searchQuery }}"</p>
							<p class="text-xs mt-1">Try different keywords</p>
						</div>
					</div>
				</div>

				<!-- Right Side Navigation (Customer Mode) -->
				<div
					v-if="!isAdminMode"
					class="flex items-center gap-2 sm:gap-4 lg:gap-6 text-xs sm:text-sm text-gray-700"
				>
					<!-- Hamburger Menu Button (Mobile) -->
					<button
						@click="toggleMobileMenu"
						class="lg:hidden p-2 rounded-md hover:bg-gray-100"
						aria-label="Toggle menu"
					>
						<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								v-if="!mobileMenuOpen"
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M4 6h16M4 12h16M4 18h16"
							/>
							<path
								v-else
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>

					<!-- Desktop Links -->
					<div class="hidden lg:flex items-center gap-4 lg:gap-6">
						<router-link to="/" class="hover:text-blue-600">Shop</router-link>
						<template v-if="isLoggedIn">
							<template v-if="!isAdmin">
								<router-link to="/account" class="hover:text-blue-600">
									Account
								</router-link>
								<router-link
									to="/cart"
									class="flex items-center gap-1 hover:text-blue-600 relative"
								>
									Cart ({{ cartItemCount }})
									<span
										v-if="cartItemCount > 0"
										class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold"
									>
										{{ cartItemCount }}
									</span>
								</router-link>
							</template>
							<router-link v-if="isAdmin" to="/admin" class="hover:text-blue-600">
								Admin Portal
							</router-link>
							<button @click="showLogoutDialog = true" class="hover:text-blue-600">
								Logout
							</button>
						</template>
						<template v-else>
							<span class="hover:text-blue-600 cursor-pointer">About Us</span>
							<router-link to="/account/login" class="hover:text-blue-600">
								Login
							</router-link>
						</template>
					</div>
				</div>

				<!-- Admin Mode Right Side -->
				<div v-else class="flex items-center gap-2 sm:gap-4 flex-shrink-0">
					<!-- Hamburger for mobile admin -->
					<button
						@click="toggleMobileMenu"
						class="lg:hidden p-2 rounded-md hover:bg-gray-100"
						aria-label="Toggle menu"
					>
						<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								v-if="!mobileMenuOpen"
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M4 6h16M4 12h16M4 18h16"
							/>
							<path
								v-else
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>

					<div class="hidden lg:flex items-center gap-3">
						<div class="flex items-center space-x-3">
							<div class="text-right hidden sm:block">
								<p class="text-sm font-medium text-gray-800">{{ displayName }}</p>
								<p class="text-xs text-gray-500">{{ userEmail }}</p>
							</div>
							<span
								:class="[
									'px-2 py-1 rounded-full text-xs font-medium',
									roleBadge?.color || 'bg-gray-100 text-gray-800',
								]"
							>
								{{ roleBadge?.text || "User" }}
							</span>
						</div>
						<slot name="notification-bell"></slot>
						<button
							@click="isAdminMode ? $emit('logout') : (showLogoutDialog = true)"
							class="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition"
						>
							Logout
						</button>
					</div>
				</div>
			</div>

			<!-- Mobile Menu Overlay and Sidebar -->
			<transition
				enter-active-class="transition-opacity duration-200"
				enter-from-class="opacity-0"
				enter-to-class="opacity-100"
				leave-active-class="transition-opacity duration-200"
				leave-from-class="opacity-100"
				leave-to-class="opacity-0"
			>
				<div
					v-if="mobileMenuOpen"
					class="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
					@click="mobileMenuOpen = false"
				></div>
			</transition>

			<transition
				enter-active-class="transition-transform duration-200"
				enter-from-class="translate-x-full"
				enter-to-class="translate-x-0"
				leave-active-class="transition-transform duration-200"
				leave-from-class="translate-x-0"
				leave-to-class="translate-x-full"
			>
				<div
					v-if="mobileMenuOpen"
					class="lg:hidden fixed right-0 top-0 bottom-0 w-64 bg-white shadow-xl z-50 overflow-y-auto"
				>
					<div class="p-4">
						<!-- Close Button -->
						<div class="flex justify-between items-center mb-6">
							<h3 class="text-lg font-bold text-gray-900">Menu</h3>
							<button
								@click="mobileMenuOpen = false"
								class="p-2 rounded-md hover:bg-gray-100"
							>
								<svg
									class="w-5 h-5"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							</button>
						</div>

						<!-- Mobile Search (Customer Mode) -->
						<div v-if="!isAdminMode" class="mb-4">
							<input
								type="text"
								placeholder="Search..."
								class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
								v-model="searchQuery"
								@keydown.enter="
									handleSearchSubmit();
									mobileMenuOpen = false;
								"
							/>
						</div>

						<!-- Navigation Links -->
						<nav class="space-y-2">
							<!-- Customer Mode Links -->
							<template v-if="!isAdminMode">
								<router-link
									to="/"
									class="block px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700"
									@click="mobileMenuOpen = false"
								>
									Shop
								</router-link>
								<template v-if="isLoggedIn">
									<template v-if="!isAdmin">
										<router-link
											to="/account"
											class="block px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700"
											@click="mobileMenuOpen = false"
										>
											Account
										</router-link>
										<router-link
											to="/cart"
											class="block px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 relative"
											@click="mobileMenuOpen = false"
										>
											Cart
											<span
												v-if="cartItemCount > 0"
												class="ml-2 bg-red-500 text-white rounded-full px-2 py-0.5 text-xs"
											>
												{{ cartItemCount }}
											</span>
										</router-link>
									</template>
									<router-link
										v-if="isAdmin"
										to="/admin"
										class="block px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700"
										@click="mobileMenuOpen = false"
									>
										Admin Portal
									</router-link>
									<button
										@click="
											showLogoutDialog = true;
											mobileMenuOpen = false;
										"
										class="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700"
									>
										Logout
									</button>
								</template>
								<template v-else>
									<router-link
										to="/account/login"
										class="block px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700"
										@click="mobileMenuOpen = false"
									>
										Login
									</router-link>
								</template>
							</template>

							<!-- Admin Mode Links -->
							<template v-else>
								<router-link
									v-for="tab in availableTabs"
									:key="tab.id"
									:to="tab.route"
									class="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700"
									:class="
										activeTab === tab.id ? 'bg-blue-100 text-blue-700' : ''
									"
									@click="mobileMenuOpen = false"
								>
									<component :is="tab.icon" class="w-5 h-5" />
									{{ tab.name }}
								</router-link>
								<div class="border-t border-gray-200 my-2"></div>
								<div class="px-4 py-2">
									<p class="text-xs text-gray-500 mb-1">Logged in as</p>
									<p class="text-sm font-medium text-gray-900">
										{{ displayName }}
									</p>
									<p class="text-xs text-gray-500">{{ userEmail }}</p>
									<span
										:class="[
											'inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium',
											roleBadge?.color || 'bg-gray-100 text-gray-800',
										]"
									>
										{{ roleBadge?.text || "User" }}
									</span>
								</div>
								<button
									@click="
										$emit('logout');
										mobileMenuOpen = false;
									"
									class="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-100 text-red-600 font-medium"
								>
									Logout
								</button>
							</template>
						</nav>
					</div>
				</div>
			</transition>
		</div>

		<div
			v-if="showLogoutDialog"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
			@click.self="showLogoutDialog = false"
		>
			<div class="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
				<h3 class="text-xl font-bold text-gray-900 mb-4">Confirm Logout</h3>
				<p class="text-gray-600 mb-6">Are you sure you want to logout?</p>
				<div class="flex gap-3 justify-end">
					<button
						@click="showLogoutDialog = false"
						class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
					>
						Cancel
					</button>
					<button
						@click="confirmLogout"
						class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
					>
						Logout
					</button>
				</div>
			</div>
		</div>
	</header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { useRouter } from "vue-router";
import { session } from "@/data/session";
import { createResource } from "frappe-ui";
import { useCart } from "@/composables/cart/useCart";
import { useRole } from "@/composables/auth/useRole";
import placeholderImage from "@/assets/images/logo.jpg";

// Props for admin mode
const props = defineProps({
	isAdminMode: {
		type: Boolean,
		default: false,
	},
	availableTabs: {
		type: Array,
		default: () => [],
	},
	activeTab: {
		type: String,
		default: "",
	},
	displayName: {
		type: String,
		default: "",
	},
	userEmail: {
		type: String,
		default: "",
	},
	roleBadge: {
		type: Object,
		default: () => ({}),
	},
});

// Emit events
defineEmits(["logout", "tab-change"]);

const router = useRouter();

const searchQuery = ref("");
const showSuggestions = ref(false);
const searchSuggestions = ref([]);
const selectedSuggestionIndex = ref(-1);
const searchTimeout = ref(null);
const mobileMenuOpen = ref(false);

function toggleMobileMenu() {
	mobileMenuOpen.value = !mobileMenuOpen.value;
}

const isLoggedIn = computed(() => session.isLoggedIn);

const { canAccessAdmin, canAccessPOS, initializeRole, userRoles } = useRole();

onMounted(() => {
	if (isLoggedIn.value) {
		initializeRole();
	}
	document.addEventListener("click", handleClickOutside);
});

watch(isLoggedIn, (newValue) => {
	if (newValue) {
		setTimeout(() => {
			initializeRole();
		}, 100);
	}
});

const isAdmin = computed(() => {
	if (!isLoggedIn.value) return false;

	const adminRoles = [
		"System Manager",
		"Administrator",
		"POS Manager",
		"Sales Manager",
		"Stock Manager",
		"POS User",
		"Cashier",
		"Sales User",
	];

	const userRolesArray = userRoles.value || [];
	const hasAdminRole = userRolesArray.some((role) => adminRoles.includes(role));

	return hasAdminRole || canAccessAdmin.value || canAccessPOS.value;
});

const showLogoutDialog = ref(false);

const { cartItemCount } = useCart();

const searchResource = createResource({
	url: "pos.api.get_products_public",
	makeParams(query) {
		return {
			search_term: query,
			limit: 8,
		};
	},
	onSuccess(data) {
		searchSuggestions.value = data || [];
	},
});

function handleSearchInput() {
	showSuggestions.value = true;

	if (searchTimeout.value) {
		clearTimeout(searchTimeout.value);
	}

	if (searchQuery.value.length < 1) {
		searchSuggestions.value = [];
		return;
	}

	searchTimeout.value = setTimeout(() => {
		searchResource.submit(searchQuery.value);
	}, 300);
}

function handleSearchFocus() {
	// Show suggestions on focus if there's already a query
	if (searchQuery.value.length >= 1) {
		showSuggestions.value = true;
		// Re-fetch suggestions
		searchResource.submit(searchQuery.value);
	} else {
		showSuggestions.value = true;
	}
}

function handleSearchSubmit() {
	closeSuggestions();
	if (searchQuery.value.trim()) {
		router.push({
			path: "/products",
			query: { search: searchQuery.value },
		});
	} else {
		// Clear search - go to products page without search query
		router.push({
			path: "/products",
		});
	}
}

function selectSuggestion(suggestion) {
	closeSuggestions();
	router.push(`/product/${suggestion.sku}`);
	searchQuery.value = "";
}

function navigateSuggestions(direction) {
	if (searchSuggestions.value.length === 0) return;

	if (direction === "down") {
		selectedSuggestionIndex.value =
			(selectedSuggestionIndex.value + 1) % searchSuggestions.value.length;
	} else if (direction === "up") {
		selectedSuggestionIndex.value =
			selectedSuggestionIndex.value <= 0
				? searchSuggestions.value.length - 1
				: selectedSuggestionIndex.value - 1;
	}

	if (selectedSuggestionIndex.value >= 0) {
		const selected = searchSuggestions.value[selectedSuggestionIndex.value];
		if (selected) {
			selectSuggestion(selected);
		}
	}
}

function closeSuggestions() {
	showSuggestions.value = false;
	selectedSuggestionIndex.value = -1;
}

function highlightMatch(text) {
	if (!searchQuery.value) return text;
	const regex = new RegExp(`(${searchQuery.value})`, "gi");
	return text.replace(regex, '<span class="bg-yellow-200">$1</span>');
}

function confirmLogout() {
	showLogoutDialog.value = false;
	session.logout.submit().then(() => {
		router.push("/account/login");
	});
}

function handleClickOutside(event) {
	if (!event.target.closest(".relative")) {
		closeSuggestions();
	}
}

onUnmounted(() => {
	document.removeEventListener("click", handleClickOutside);
});
</script>

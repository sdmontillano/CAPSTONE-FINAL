<template>
	<div class="min-h-screen bg-gray-50 flex flex-col">
		<!-- Header -->
		<AppNavigation />

		<!-- Breadcrumb -->
		<div class="bg-white border-b border-gray-200 py-3">
			<div class="max-w-7xl mx-auto px-4">
				<div class="text-sm text-gray-600">
					<router-link to="/" class="hover:text-blue-600">Home</router-link>
					<span class="mx-2">></span>
					<span class="text-gray-900">{{ selectedCategory || "All Products" }}</span>
				</div>
			</div>
		</div>

		<!-- Main Content -->
		<main class="flex-1 max-w-7xl mx-auto px-4 py-6">
			<!-- Mobile Filter Toggle -->
			<button
				@click="showMobileFilters = true"
				class="lg:hidden mb-4 w-full bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium flex items-center justify-center gap-2"
			>
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
					/>
				</svg>
				Filters & Sort
			</button>

			<div class="flex gap-4 lg:gap-8">
				<!-- Left Sidebar - Filters (Desktop) -->
				<aside class="hidden lg:block w-64 flex-shrink-0">
					<div class="bg-white rounded-lg border border-gray-200 p-6">
						<h2 class="text-lg font-bold text-gray-900 mb-6">Filters</h2>

						<!-- Categories -->
						<div class="mb-6">
							<h3 class="font-semibold text-gray-900 mb-3">Categories</h3>
							<div class="space-y-2 max-h-60 overflow-y-auto">
								<label
									v-for="category in availableCategories"
									:key="category"
									class="flex items-center"
								>
									<input
										type="checkbox"
										:value="category"
										v-model="selectedCategories"
										@change="applyFilters"
										class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
									/>
									<span class="ml-2 text-gray-700 text-sm">{{ category }}</span>
								</label>
							</div>
						</div>

						<!-- Price Range -->
						<div class="mb-6">
							<h3 class="font-semibold text-gray-900 mb-3">Price Range</h3>
							<div class="space-y-2">
								<input
									type="number"
									v-model="priceMin"
									placeholder="Min"
									class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
								/>
								<input
									type="number"
									v-model="priceMax"
									placeholder="Max"
									class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
								/>
								<button
									@click="applyFilters"
									class="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 text-sm font-medium"
								>
									Apply
								</button>
							</div>
						</div>

						<!-- Availability -->
						<div>
							<h3 class="font-semibold text-gray-900 mb-3">Availability</h3>
							<div class="space-y-2">
								<label class="flex items-center">
									<input
										type="checkbox"
										v-model="showInStockOnly"
										@change="applyFilters"
										class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
									/>
									<span class="ml-2 text-gray-700 text-sm">In Stock Only</span>
								</label>
							</div>
						</div>
					</div>
				</aside>

				<!-- Right Content - Products Grid -->
				<div class="flex-1 min-w-0">
					<!-- Header -->
					<div
						class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6"
					>
						<h1 class="text-xl sm:text-2xl font-bold text-gray-900">
							{{ selectedCategory || "All Products" }}
							<span class="text-sm sm:text-base font-normal text-gray-500 ml-2">
								({{ filteredProducts.length }} items)
							</span>
						</h1>
						<div class="flex items-center gap-2 w-full sm:w-auto">
							<span class="text-xs sm:text-sm text-gray-600">Sort:</span>
							<select
								v-model="sortBy"
								@change="applyFilters"
								class="flex-1 sm:flex-none px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs sm:text-sm"
							>
								<option value="popularity">Popularity</option>
								<option value="price-asc">Price: Low to High</option>
								<option value="price-desc">Price: High to Low</option>
								<option value="name">Name A-Z</option>
							</select>
						</div>
					</div>

					<!-- Loading State -->
					<div v-if="loading" class="text-center py-12">
						<div
							class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"
						></div>
						<p class="text-gray-500">Loading products...</p>
					</div>

					<!-- Products Grid -->
					<div
						v-else-if="paginatedProducts.length > 0"
						class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4 mb-8"
					>
						<div
							v-for="product in paginatedProducts"
							:key="product.sku"
							class="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
							@click="navigateToProduct(product.sku)"
						>
							<!-- Product Image -->
							<div
								class="h-48 sm:h-56 bg-gray-100 flex items-center justify-center overflow-hidden"
							>
								<img
									:src="product.product_image || placeholderImage"
									:alt="product.name1"
									class="w-full h-full object-cover"
									@error="(e) => (e.target.src = placeholderImage)"
								/>
							</div>
							<!-- Product Info -->
							<div class="p-4">
								<h3
									class="font-semibold text-base text-gray-900 mb-3 line-clamp-2 min-h-[3rem]"
								>
									{{ product.name1 }}
								</h3>
								<div class="flex items-center justify-between mb-2">
									<p class="text-xl font-bold text-blue-600">
										₱{{ formatPrice(product.price) }}
									</p>
									<span
										class="text-xs font-medium px-2 py-1 rounded"
										:class="
											product.stock_level > 0
												? 'bg-green-100 text-green-800'
												: 'bg-red-100 text-red-800'
										"
									>
										{{
											product.stock_level > 0
												? `${product.stock_level} in stock`
												: "Out of stock"
										}}
									</span>
								</div>
								<button
									@click.stop="handleAddToCart(product)"
									:disabled="product.stock_level <= 0 || addingToCart[product.sku]"
									class="w-full py-2 px-3 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50"
									:class="product.stock_level > 0 ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-400 cursor-not-allowed'"
								>
									{{ addingToCart[product.sku] ? "Adding..." : product.stock_level > 0 ? "Add to Cart" : "Out of Stock" }}
								</button>
							</div>
						</div>
					</div>

					<!-- Empty State -->
					<div v-else class="text-center py-12">
						<p class="text-gray-600 text-xl mb-6">No products found.</p>
						<router-link to="/customer">
							<button
								class="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
							>
								Back to Home
							</button>
						</router-link>
					</div>

					<!-- Load More -->
					<div
						v-if="paginatedProducts.length > 0"
						class="flex flex-col items-center gap-3 mt-6 sm:mt-8"
					>
						<p class="text-sm text-gray-600">
							Showing {{ paginatedProducts.length }} of
							{{ filteredProducts.length }} products
						</p>
						<button
							v-if="hasMoreProducts"
							@click="loadMoreProducts"
							class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
						>
							Load More Products
						</button>
					</div>
				</div>
			</div>

			<!-- Mobile Filters Overlay -->
			<div
				v-if="showMobileFilters"
				class="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
				@click="showMobileFilters = false"
			></div>

			<!-- Mobile Filters Sidebar -->
			<div
				v-if="showMobileFilters"
				class="fixed right-0 top-0 bottom-0 w-80 max-w-[90vw] bg-white shadow-xl z-50 overflow-y-auto lg:hidden"
			>
				<div class="p-4">
					<div class="flex justify-between items-center mb-6">
						<h2 class="text-lg font-bold text-gray-900">Filters</h2>
						<button
							@click="showMobileFilters = false"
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

					<!-- Sort -->
					<div class="mb-6">
						<h3 class="font-semibold text-gray-900 mb-3">Sort By</h3>
						<select
							v-model="sortBy"
							@change="applyFilters"
							class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
						>
							<option value="popularity">Popularity</option>
							<option value="price-asc">Price: Low to High</option>
							<option value="price-desc">Price: High to Low</option>
							<option value="name">Name A-Z</option>
						</select>
					</div>

					<!-- Categories -->
					<div class="mb-6">
						<h3 class="font-semibold text-gray-900 mb-3">Categories</h3>
						<div class="space-y-2 max-h-48 overflow-y-auto">
							<label
								v-for="category in availableCategories"
								:key="category"
								class="flex items-center"
							>
								<input
									type="checkbox"
									:value="category"
									v-model="selectedCategories"
									@change="applyFilters"
									class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
								/>
								<span class="ml-2 text-gray-700 text-sm">{{ category }}</span>
							</label>
						</div>
					</div>

					<!-- Price Range -->
					<div class="mb-6">
						<h3 class="font-semibold text-gray-900 mb-3">Price Range</h3>
						<div class="space-y-2">
							<input
								type="number"
								v-model="priceMin"
								placeholder="Min"
								class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
							/>
							<input
								type="number"
								v-model="priceMax"
								placeholder="Max"
								class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
							/>
							<button
								@click="applyFilters"
								class="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 text-sm font-medium"
							>
								Apply
							</button>
						</div>
					</div>

					<!-- Availability -->
					<div class="mb-6">
						<h3 class="font-semibold text-gray-900 mb-3">Availability</h3>
						<div class="space-y-2">
							<label class="flex items-center">
								<input
									type="checkbox"
									v-model="showInStockOnly"
									@change="applyFilters"
									class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
								/>
								<span class="ml-2 text-gray-700 text-sm">In Stock Only</span>
							</label>
						</div>
					</div>

					<!-- Apply & Clear Buttons -->
					<div class="flex gap-2">
						<button
							@click="clearFilters"
							class="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
						>
							Clear All
						</button>
						<button
							@click="showMobileFilters = false"
							class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
						>
							Apply
						</button>
					</div>
				</div>
			</div>
		</main>

		<!-- Success Message -->
		<div
			v-if="showSuccessMessage"
			class="fixed bottom-4 left-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-40"
		>
			Item added to pre-order cart successfully!
		</div>

		<!-- Footer -->
		<footer class="bg-gray-900 text-white py-8 mt-auto">
			<div class="container mx-auto px-4">
				<div class="flex justify-center space-x-6 mb-4">
					<a href="#" class="text-gray-400 hover:text-white text-sm">Privacy Policy</a>
					<a href="#" class="text-gray-400 hover:text-white text-sm">Terms of Service</a>
					<a href="#" class="text-gray-400 hover:text-white text-sm">FAQs</a>
				</div>
				<div class="flex justify-center space-x-4 mb-4">
					<button
						class="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700"
					>
						FB
					</button>
					<button
						class="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700"
					>
						IG
					</button>
					<button
						class="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700"
					>
						TW
					</button>
				</div>
				<div class="text-center text-sm text-gray-400">
					&copy; 2025 RG28 Motors. All rights reserved.
				</div>
			</div>
		</footer>
	</div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "@/composables/auth/useAuth";
import { useProducts } from "@/composables/products/useProducts";
import { useCart } from "@/composables/cart/useCart";
import { userResource } from "@/data/user";
import AppNavigation from "@/components/AppNavigation.vue";
import placeholderImage from "@/assets/images/logo.jpg";

const route = useRoute();
const router = useRouter();
const { logout } = useAuth();
const { products, loading, fetchProducts } = useProducts();
const { cartItemCount, addToCart, setCustomer, setCartType } = useCart();

// State
const searchQuery = ref((route.query.search as string) || "");
const selectedCategory = ref("");
const selectedCategories = ref<string[]>([]);
const selectedBrands = ref<string[]>([]);
const priceMin = ref<number | null>(null);
const priceMax = ref<number | null>(null);
const sortBy = ref("popularity");
const displayedItemsCount = ref(16);
const addingToCart = reactive<Record<string, boolean>>({});
const showSuccessMessage = ref(false);
const showMobileFilters = ref(false);
const showInStockOnly = ref(false);

// Dynamic categories from products
const availableCategories = computed(() => {
	const categories = new Set<string>();
	products.value.forEach((product: any) => {
		if (product.category) {
			categories.add(product.category);
		}
	});
	return Array.from(categories).sort();
});

// Computed
const filteredProducts = computed(() => {
	let filtered = products.value;

	// Search filter
	if (searchQuery.value) {
		const query = searchQuery.value.toLowerCase();
		filtered = filtered.filter(
			(p: any) =>
				p.name1?.toLowerCase().includes(query) ||
				p.sku?.toLowerCase().includes(query) ||
				p.category?.toLowerCase().includes(query),
		);
	}

	// Category filter
	if (selectedCategories.value.length > 0) {
		filtered = filtered.filter((p: any) => selectedCategories.value.includes(p.category));
	}

	// Brand filter (assuming products have a brand field)
	if (selectedBrands.value.length > 0) {
		filtered = filtered.filter((p: any) =>
			selectedBrands.value.some((brand) => p.name1?.includes(brand)),
		);
	}

	// Price range filter
	if (priceMin.value !== null) {
		filtered = filtered.filter((p: any) => p.price >= priceMin.value!);
	}
	if (priceMax.value !== null) {
		filtered = filtered.filter((p: any) => p.price <= priceMax.value!);
	}

	// Stock availability filter
	if (showInStockOnly.value) {
		filtered = filtered.filter((p: any) => p.stock_level > 0);
	}

	// Sort
	if (sortBy.value === "price-asc") {
		filtered = [...filtered].sort((a: any, b: any) => a.price - b.price);
	} else if (sortBy.value === "price-desc") {
		filtered = [...filtered].sort((a: any, b: any) => b.price - a.price);
	} else if (sortBy.value === "name") {
		filtered = [...filtered].sort((a: any, b: any) => a.name1.localeCompare(b.name1));
	}

	return filtered;
});

const paginatedProducts = computed(() => {
	return filteredProducts.value.slice(0, displayedItemsCount.value);
});

const hasMoreProducts = computed(() => {
	return displayedItemsCount.value < filteredProducts.value.length;
});

// Methods
const applyFilters = () => {
	displayedItemsCount.value = 16;
};

const loadMoreProducts = () => {
	displayedItemsCount.value += 16;
};

const addToPreOrder = async (product: any) => {
	// Check if user is logged in
	if (!userResource.data?.email) {
		// Redirect to login with current page as redirect
		router.push({
			name: "Login",
			query: { redirect: route.fullPath },
		});
		return;
	}

	addingToCart[product.sku] = true;
	try {
		await addToCart(product, 1);

		const productIndex = products.value.findIndex((p) => p.sku === product.sku);
		if (productIndex >= 0) {
			products.value[productIndex].stock_level -= 1;
		}

		showSuccessMessage.value = true;
		setTimeout(() => {
			showSuccessMessage.value = false;
		}, 3000);
	} catch (error: any) {
		alert(error.message || "Failed to add to cart");
	} finally {
		addingToCart[product.sku] = false;
	}
};

const handleAddToCart = async (product: any) => {
	await addToPreOrder(product);
};

const navigateToProduct = (sku: string) => {
	router.push({ name: "ProductDetail", params: { sku } });
};

const clearFilters = () => {
	selectedCategories.value = [];
	selectedBrands.value = [];
	priceMin.value = null;
	priceMax.value = null;
	showInStockOnly.value = false;
	sortBy.value = "popularity";
	applyFilters();
};

const formatPrice = (price: number) => {
	return price.toLocaleString("en-PH", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
};

// Initialize
onMounted(async () => {
	if (userResource.data?.email) {
		setCustomer(userResource.data.email);
	}
	setCartType("pre-order");

	await fetchProducts();

	// Apply search from route query
	if (route.query.search) {
		searchQuery.value = route.query.search as string;
	}
	if (route.query.category) {
		selectedCategory.value = route.query.category as string;
		selectedCategories.value = [selectedCategory.value];
	}
});

// Watch for route changes
watch(
	() => route.query.search,
	(newSearch) => {
		if (newSearch) {
			searchQuery.value = newSearch as string;
		} else {
			searchQuery.value = "";
		}
	},
);

// Reset displayedItemsCount when filters change
watch(
	() => [
		searchQuery.value,
		selectedCategories.value.length,
		priceMin.value,
		priceMax.value,
		showInStockOnly.value,
		sortBy.value,
	],
	() => {
		displayedItemsCount.value = 16;
	},
);
</script>

<style scoped>
.container {
	max-width: 1200px;
}

.line-clamp-2 {
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}
</style>

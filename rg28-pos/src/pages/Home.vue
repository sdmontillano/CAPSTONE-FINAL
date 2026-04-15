<template>
	<div class="min-h-screen bg-gray-50 flex flex-col">
		<!-- Header -->
		<AppNavigation />

		<!-- Hero Section -->
		<section class="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
			<div class="container mx-auto px-4">
				<div class="max-w-3xl">
					<h1 class="text-4xl md:text-5xl font-bold mb-4">
						Quality Motorcycle Parts & Accessories
					</h1>
					<p class="text-xl mb-8 text-blue-100">
						Find everything you need for your motorcycle - from engine parts to
						accessories
					</p>
					<button
						@click="navigateToProductsList"
						class="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
					>
						Browse Products
					</button>
				</div>
			</div>
		</section>

		<!-- Products Section -->
		<main ref="productsSection" class="flex-1 container mx-auto px-4 py-12">
			<div class="mb-8">
				<h2 class="text-3xl font-bold text-gray-900 mb-4">
					<template v-if="searchQuery">
						Search Results for "{{ searchQuery }}"
					</template>
					<template v-else> Featured Products </template>
				</h2>
				<p class="text-gray-600">
					<template v-if="searchQuery">
						Found {{ displayedProducts.length }} product{{
							displayedProducts.length !== 1 ? "s" : ""
						}}
					</template>
					<template v-else>
						Browse our selection of high-quality motorcycle parts
					</template>
				</p>
			</div>

			<!-- Loading State -->
			<div v-if="loading" class="text-center py-12">
				<div
					class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"
				></div>
				<p class="mt-4 text-gray-600">Loading products...</p>
			</div>

			<!-- Error State -->
			<div v-else-if="error" class="text-center py-12">
				<p class="text-red-600">{{ error }}</p>
			</div>

			<!-- Products Grid -->
			<div
				v-else
				class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4"
			>
				<div
					v-for="product in displayedProducts"
					:key="product.sku"
					class="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition"
				>
					<div
						@click="navigateToProduct(product.sku)"
						class="aspect-square bg-gray-100 overflow-hidden cursor-pointer relative"
					>
						<img
							:src="product.product_image || placeholderImage"
							:alt="product.name1"
							class="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
							@error="(e) => (e.target.src = placeholderImage)"
						/>
					</div>
					<div class="p-4">
						<div class="text-xs text-gray-500 mb-1">{{ product.category }}</div>
						<h3
							@click="navigateToProduct(product.sku)"
							class="font-semibold text-gray-900 mb-2 line-clamp-2 cursor-pointer hover:text-blue-600"
						>
							{{ product.name1 }}
						</h3>
						<div class="flex items-center justify-between mb-2">
							<span class="text-xl font-bold text-blue-600">
								₱{{ product.price?.toFixed(2) }}
							</span>
							<span
								class="text-xs"
								:class="
									product.stock_level > 0 ? 'text-green-600' : 'text-red-600'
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
							v-if="isLoggedIn"
							@click.stop="handleAddToCart(product)"
							class="w-full py-2 px-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
						>
							Add to Cart
						</button>
						<router-link
							v-else
							:to="{ name: 'Login', query: { redirect: '/' } }"
							class="block w-full py-2 px-3 text-sm font-medium text-center text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
						>
							Login to Order
						</router-link>
					</div>
				</div>
			</div>

			<!-- Empty State -->
			<div
				v-if="!loading && !error && displayedProducts.length === 0"
				class="text-center py-12"
			>
				<svg
					class="h-16 w-16 mx-auto mb-4 text-gray-300"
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
				<p class="text-gray-600 mb-2">
					<template v-if="searchQuery">
						No products found matching "{{ searchQuery }}"
					</template>
					<template v-else> No products available </template>
				</p>
				<p v-if="searchQuery" class="text-sm text-gray-500">
					Try different keywords or browse all products
				</p>
			</div>
		</main>

		<!-- Footer -->
		<footer class="bg-gray-800 text-white py-8 mt-12">
			<div class="container mx-auto px-4">
				<div class="grid grid-cols-1 md:grid-cols-3 gap-8">
					<div>
						<h3 class="text-xl font-bold mb-4">RG28 Motors</h3>
						<p class="text-gray-400">
							Your trusted source for motorcycle parts and accessories
						</p>
					</div>
					<div>
						<h4 class="font-semibold mb-4">Quick Links</h4>
						<ul class="space-y-2 text-gray-400">
							<li>
								<router-link to="/" class="hover:text-white">Shop</router-link>
							</li>
							<li><span class="hover:text-white cursor-pointer">About Us</span></li>
							<li><span class="hover:text-white cursor-pointer">Contact</span></li>
						</ul>
					</div>
					<div>
						<h4 class="font-semibold mb-4">Contact Us</h4>
						<p class="text-gray-400">Email: info@rg28motors.com</p>
						<p class="text-gray-400">Phone: (123) 456-7890</p>
					</div>
				</div>
				<div class="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
					<p>&copy; 2025 RG28 Motors. All rights reserved.</p>
				</div>
			</div>
		</footer>
	</div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { session } from "@/data/session";
import { useCart } from "@/composables/cart/useCart";
import { call } from "frappe-ui";
import AppNavigation from "@/components/AppNavigation.vue";
import placeholderImage from "@/assets/images/logo.jpg";

const router = useRouter();
const route = useRoute();
const { addToCart: addToCartComposable } = useCart();

const products = ref([]);
const loading = ref(false);
const error = ref(null);
const productsSection = ref(null);

const isLoggedIn = computed(() => session.isLoggedIn);

const searchQuery = computed(() => route.query.search || "");

const displayedProducts = computed(() => {
	// Filter products based on search query
	if (!searchQuery.value) {
		return products.value;
	}

	const query = searchQuery.value.toLowerCase();
	return products.value.filter(
		(product) =>
			(product.name1 && product.name1.toLowerCase().includes(query)) ||
			(product.category && product.category.toLowerCase().includes(query)) ||
			(product.sku && product.sku.toLowerCase().includes(query)),
	);
});

const fetchProducts = async (searchTerm = null) => {
	loading.value = true;
	error.value = null;

	try {
		// Use guest-accessible API endpoint
		const result = await call("pos.api.get_products_public", {
			limit: 18,
			search_term: searchTerm,
		});

		products.value = result || [];
	} catch (e) {
		console.error("Error fetching products:", e);
		error.value = "Failed to load products";
	} finally {
		loading.value = false;
	}
};

// Watch for search query changes
watch(searchQuery, (newQuery) => {
	if (newQuery) {
		fetchProducts(newQuery);
		// Scroll to products section
		if (productsSection.value) {
			productsSection.value.scrollIntoView({ behavior: "smooth" });
		}
	}
});

const handleAddToCart = async (product) => {
	if (!isLoggedIn.value) {
		// Store current page for redirect after login
		router.push({
			name: "Login",
			query: { redirect: router.currentRoute.value.fullPath },
		});
		return;
	}

	try {
		await addToCartComposable(product, 1);
	} catch (e) {
		console.error("Error adding to cart:", e);
	}
};

const navigateToProduct = (sku) => {
	router.push({ name: "ProductDetail", params: { sku } });
};

const navigateToProductsList = () => {
	router.push({ name: "ProductsList" });
};

onMounted(() => {
	fetchProducts();
});
</script>

<template>
	<div class="min-h-screen bg-gray-50 flex flex-col">
		<!-- Header -->
		<AppNavigation />

		<!-- Breadcrumb -->
		<div class="bg-white border-b border-gray-200 py-3">
			<div class="container mx-auto px-4">
				<div class="text-sm text-gray-600">
					<router-link to="/" class="hover:text-blue-600">Home</router-link>
					<template v-if="product">
						<span class="mx-2">›</span>
						<span class="text-gray-900">{{ product.name1 }}</span>
					</template>
				</div>
			</div>
		</div>

		<!-- Loading State -->
		<div v-if="loading" class="flex-1 flex items-center justify-center">
			<div class="text-center py-12">
				<div
					class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"
				></div>
				<p class="mt-4 text-gray-600">Loading product...</p>
			</div>
		</div>

		<!-- Error State -->
		<div v-else-if="error" class="flex-1 flex items-center justify-center">
			<div class="text-center py-12">
				<p class="text-red-600 mb-4">{{ error }}</p>
				<router-link to="/" class="text-blue-600 hover:text-blue-700">
					← Back to Home
				</router-link>
			</div>
		</div>

		<!-- Product Details -->
		<main v-else-if="product" class="flex-1 container mx-auto px-4 py-8">
			<div class="bg-white rounded-lg shadow-sm overflow-hidden">
				<div class="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
					<!-- Product Image -->
					<div class="aspect-square bg-gray-100 rounded-lg overflow-hidden">
						<img
							:src="product.product_image || placeholderImage"
							:alt="product.name1"
							class="w-full h-full object-cover"
							@error="(e) => (e.target.src = placeholderImage)"
						/>
					</div>
					<!-- Product Info -->
					<div class="flex flex-col">
						<div class="mb-2">
							<span
								class="inline-block px-3 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full"
							>
								{{ product.category }}
							</span>
						</div>

						<h1 class="text-3xl font-bold text-gray-900 mb-4">
							{{ product.name1 }}
						</h1>

						<div class="text-xs text-gray-500 mb-6">SKU: {{ product.sku }}</div>

						<div class="mb-6">
							<div class="text-4xl font-bold text-blue-600 mb-2">
								₱{{ product.price?.toFixed(2) }}
							</div>
							<div class="flex items-center gap-2">
								<span
									class="text-sm font-medium"
									:class="
										product.stock_level > 0 ? 'text-green-600' : 'text-red-600'
									"
								>
									{{ product.stock_level > 0 ? "In Stock" : "Out of Stock" }}
								</span>
								<span v-if="product.stock_level > 0" class="text-sm text-gray-500">
									({{ product.stock_level }} available)
								</span>
							</div>
						</div>

						<div v-if="product.description" class="mb-6">
							<h3 class="text-lg font-semibold text-gray-900 mb-2">Description</h3>
							<p class="text-gray-600 leading-relaxed">
								{{ product.description }}
							</p>
						</div>

						<!-- Quantity Selector -->
						<div class="mb-6">
							<label class="block text-sm font-medium text-gray-700 mb-2">
								Quantity
							</label>
							<div class="flex items-center gap-4">
								<div class="flex items-center border border-gray-300 rounded-lg">
									<button
										@click="decreaseQuantity"
										:disabled="quantity <= 1"
										class="px-4 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
									>
										−
									</button>
									<input
										v-model.number="quantity"
										type="number"
										min="1"
										:max="product.stock_level"
										class="w-16 text-center border-x border-gray-300 py-2 focus:outline-none"
									/>
									<button
										@click="increaseQuantity"
										:disabled="quantity >= product.stock_level"
										class="px-4 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
									>
										+
									</button>
								</div>
								<span class="text-sm text-gray-500">
									Total: ₱{{ (product.price * quantity).toFixed(2) }}
								</span>
							</div>
						</div>

						<!-- Action Buttons -->
						<div class="flex gap-4 mt-auto">
							<button
								@click="handleAddToCart"
								:disabled="product.stock_level <= 0 || addingToCart"
								class="flex-1 py-3 rounded-lg font-semibold transition"
								:class="
									product.stock_level > 0
										? 'bg-blue-600 text-white hover:bg-blue-700'
										: 'bg-gray-300 text-gray-500 cursor-not-allowed'
								"
							>
								{{ addingToCart ? "Adding..." : "Add to Cart" }}
							</button>
							<router-link
								to="/"
								class="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition flex items-center justify-center"
							>
								Continue Shopping
							</router-link>
						</div>

						<!-- Success Message -->
						<div
							v-if="successMessage"
							class="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg"
						>
							<p class="text-green-800 text-sm">{{ successMessage }}</p>
						</div>

						<!-- Error Message -->
						<div
							v-if="cartError"
							class="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg"
						>
							<p class="text-red-800 text-sm">{{ cartError }}</p>
						</div>
					</div>
				</div>
			</div>

			<div v-if="relatedProducts.length > 0" class="mt-12">
				<h2 class="text-2xl font-bold text-gray-900 mb-6">More Products</h2>
				<div class="grid grid-cols-2 md:grid-cols-4 gap-6">
					<div
						v-for="relatedProduct in relatedProducts"
						:key="relatedProduct.sku"
						@click="navigateToProduct(relatedProduct.sku)"
						class="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition cursor-pointer"
					>
						<div class="aspect-square bg-gray-100 overflow-hidden">
							<img
								:src="relatedProduct.product_image || placeholderImage"
								:alt="relatedProduct.name1"
								class="w-full h-full object-cover"
								@error="(e) => (e.target.src = placeholderImage)"
							/>
						</div>
						<div class="p-4">
							<h3 class="font-semibold text-gray-900 mb-2 line-clamp-2 text-sm">
								{{ relatedProduct.name1 }}
							</h3>
							<div class="text-lg font-bold text-blue-600">
								₱{{ relatedProduct.price?.toFixed(2) }}
							</div>
						</div>
					</div>
				</div>
			</div>
		</main>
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

const product = ref(null);
const relatedProducts = ref([]);
const loading = ref(false);
const error = ref(null);
const quantity = ref(1);
const addingToCart = ref(false);
const successMessage = ref(null);
const cartError = ref(null);

const isLoggedIn = computed(() => session.isLoggedIn);

const fetchProduct = async (sku) => {
	loading.value = true;
	error.value = null;

	try {
		// Fetch the specific product by SKU
		const foundProduct = await call("pos.api.get_product_by_sku", {
			sku: sku,
		});

		if (!foundProduct) {
			error.value = "Product not found";
			return;
		}

		product.value = foundProduct;

		// Fetch related products from same category
		if (foundProduct.category) {
			const result = await call("pos.api.get_products_public", {
				limit: 50,
				search_term: null,
			});

			relatedProducts.value = result
				.filter((p) => p.category === foundProduct.category && p.sku !== sku)
				.slice(0, 4);
		}
	} catch (e) {
		console.error("Error fetching product:", e);
		error.value = "Failed to load product";
	} finally {
		loading.value = false;
	}
};

const increaseQuantity = () => {
	if (quantity.value < product.value.stock_level) {
		quantity.value++;
	}
};

const decreaseQuantity = () => {
	if (quantity.value > 1) {
		quantity.value--;
	}
};

const handleAddToCart = async () => {
	if (!isLoggedIn.value) {
		router.push({
			name: "Login",
			query: { redirect: route.fullPath },
		});
		return;
	}

	addingToCart.value = true;
	cartError.value = null;
	successMessage.value = null;

	try {
		await addToCartComposable(product.value, quantity.value);
		successMessage.value = `Added ${quantity.value} item(s) to cart!`;
		quantity.value = 1;

		// Clear success message after 3 seconds
		setTimeout(() => {
			successMessage.value = null;
		}, 3000);
	} catch (e) {
		console.error("Error adding to cart:", e);
		cartError.value = "Failed to add to cart. Please try again.";
	} finally {
		addingToCart.value = false;
	}
};

const navigateToProduct = (sku) => {
	router.push({ name: "ProductDetail", params: { sku } });
};

// Watch for route changes
watch(
	() => route.params.sku,
	(newSku) => {
		if (newSku) {
			quantity.value = 1;
			successMessage.value = null;
			cartError.value = null;
			fetchProduct(newSku);
		}
	},
	{ immediate: true },
);

onMounted(() => {
	const sku = route.params.sku;
	if (sku) {
		fetchProduct(sku);
	}
});
</script>

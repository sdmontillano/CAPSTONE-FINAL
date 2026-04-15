<template>
	<div class="min-h-screen bg-gray-50">
		<!-- Header -->
		<header class="bg-blue-600 text-white">
			<div class="container mx-auto px-2 sm:px-4">
				<!-- Top bar -->
				<div class="flex justify-between items-center py-3 border-b border-blue-500">
					<router-link to="/customer" class="text-xl font-bold hover:opacity-80">
						RG28 Motors
					</router-link>
					<div class="flex items-center space-x-2 sm:space-x-4 text-sm">
						<span>Shop</span>
						<span>Categories</span>
						<span class="hidden sm:inline">About Us</span>
						<router-link to="/customer/account" class="hover:underline">
							Account
						</router-link>
						<router-link
							to="/customer/cart"
							class="flex items-center gap-1 hover:underline relative"
						>
							Cart ({{ cartItemCount }})
							<span
								v-if="cartItemCount > 0"
								class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold"
							>
								{{ cartItemCount }}
							</span>
						</router-link>
					</div>
				</div>

				<!-- Main header with search -->
				<div class="flex justify-between items-center py-3">
					<div class="relative w-full max-w-md">
						<input
							type="text"
							placeholder="Search products..."
							class="px-4 py-2 pr-10 rounded-lg text-gray-800 w-full focus:outline-none focus:ring-2 focus:ring-white"
							v-model="searchQuery"
							@keyup.enter="handleSearch"
						/>
						<svg
							class="absolute right-3 top-2.5 h-5 w-5 text-gray-400"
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
					</div>
					<Button @click="logout" variant="outline"> Logout </Button>
				</div>
			</div>
		</header>

		<!-- Hero Section -->
		<section class="bg-blue-600 text-white py-8 sm:py-12 md:py-16">
			<div class="container mx-auto px-4 text-center">
				<h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
					Motorcycle Parts Pre-Orders
				</h2>
				<p class="text-base sm:text-lg md:text-xl mb-6 sm:mb-8">
					Secure Your Parts Now - **Pickup Only, No Delivery**
				</p>
				<Button
					class="bg-white text-blue-600 hover:bg-gray-100 px-4 sm:px-6 md:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold rounded-lg w-full sm:w-auto"
					@click="scrollToProducts"
				>
					Browse Pre-Order Parts
				</Button>
			</div>
		</section>

		<!-- How It Works Section -->
		<section class="py-12 md:py-16 bg-white">
			<div class="container mx-auto px-4">
				<h3 class="text-2xl md:text-3xl font-bold text-center mb-8 md:mb-12 text-gray-800">
					How It Works
				</h3>
				<div class="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
					<div class="text-center">
						<div
							class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4"
						>
							<span class="text-2xl font-bold text-blue-600">1.</span>
						</div>
						<h4 class="text-xl font-semibold mb-2 text-gray-800">Select Your Parts</h4>
						<p class="text-gray-600">
							Browse our catalog and add the parts you need to your pre-order cart.
						</p>
					</div>
					<div class="text-center">
						<div
							class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4"
						>
							<span class="text-2xl font-bold text-blue-600">2.</span>
						</div>
						<h4 class="text-xl font-semibold mb-2 text-gray-800">Confirm Order</h4>
						<p class="text-gray-600">
							Complete your pre-order online. Payment will be made at pickup.
						</p>
					</div>
					<div class="text-center">
						<div
							class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4"
						>
							<span class="text-2xl font-bold text-blue-600">3.</span>
						</div>
						<h4 class="text-xl font-semibold mb-2 text-gray-800">Pickup In Store</h4>
						<p class="text-gray-600">
							We'll notify you when your order is ready for pickup at our Cagayan de
							Oro branch.
						</p>
					</div>
				</div>
			</div>
		</section>

		<!-- Featured Products Section -->
		<section class="py-16 bg-white">
			<div class="container mx-auto px-4">
				<div class="text-center mb-12">
					<h3 class="text-3xl font-bold text-gray-800 mb-4">
						Featured Pre-Order Products
					</h3>
					<p class="text-gray-600 max-w-2xl mx-auto">
						Check out our most popular motorcycle parts and accessories available for
						pre-order.
					</p>
				</div>

				<!-- Loading State -->
				<div v-if="loadingFeatured" class="text-center py-12">
					<div
						class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"
					></div>
					<p class="text-gray-500">Loading featured products...</p>
				</div>

				<!-- Featured Products Grid -->
				<div
					v-else-if="featuredProducts.length > 0"
					class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 mb-8"
				>
					<div
						v-for="product in featuredProducts"
						:key="product.sku"
						class="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
						@click="openProductDetails(product)"
					>
						<div
							class="h-48 bg-gray-100 flex items-center justify-center overflow-hidden"
						>
							<img
								v-if="product.product_image"
								:src="product.product_image"
								:alt="product.name1"
								class="w-full h-full object-cover"
							/>
							<span v-else class="text-gray-400 text-xs">No Image</span>
						</div>
						<div class="p-4">
							<span class="text-xs font-semibold text-blue-600 uppercase">{{
								product.category
							}}</span>
							<h4 class="text-lg font-semibold text-gray-900 mt-1 mb-2 line-clamp-2">
								{{ product.name1 }}
							</h4>
							<p class="text-sm text-gray-600 mb-3">SKU: {{ product.sku }}</p>
							<div class="flex justify-between items-center mb-3">
								<p class="text-xl font-bold text-gray-900">
									₱ {{ formatPrice(product.price) }}
								</p>
								<p
									class="text-sm font-medium"
									:class="{
										'text-green-600': product.stock_level > 10,
										'text-orange-500':
											product.stock_level <= 10 && product.stock_level > 0,
										'text-red-600': product.stock_level === 0,
									}"
								>
									{{
										product.stock_level > 10
											? "In Stock"
											: product.stock_level > 0
												? `Low Stock (${product.stock_level})`
												: "Out of Stock"
									}}
								</p>
							</div>
							<Button
								variant="solid"
								class="w-full bg-blue-600 hover:bg-blue-700 text-white"
								@click.stop="addToPreOrder(product)"
								:loading="addingToCart[product.sku]"
								:disabled="product.stock_level === 0"
							>
								{{
									product.stock_level === 0 ? "Out of Stock" : "Add to Pre-Order"
								}}
							</Button>
						</div>
					</div>
				</div>

				<!-- View All Button -->
				<div class="text-center">
					<Button
						@click="scrollToProducts"
						variant="outline"
						class="border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-3 text-lg font-semibold"
					>
						View All Products
					</Button>
				</div>
			</div>
		</section>

		<!-- Product Details Modal -->
		<div
			v-if="showProductDetails && selectedProduct"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
			@click.self="closeProductDetails"
		>
			<div
				class="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
			>
				<div class="p-6">
					<div class="flex justify-between items-center mb-6">
						<h3 class="text-2xl font-bold text-gray-900">Product Details</h3>
						<button
							@click="closeProductDetails"
							class="text-gray-400 hover:text-gray-600"
						>
							<svg
								class="w-6 h-6"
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

					<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
						<!-- Product Image -->
						<div
							class="bg-gray-100 rounded-lg overflow-hidden h-80 flex items-center justify-center"
						>
							<img
								v-if="selectedProduct.product_image"
								:src="selectedProduct.product_image"
								:alt="selectedProduct.name1"
								class="w-full h-full object-cover"
							/>
							<span v-else class="text-gray-400">No Image Available</span>
						</div>

						<!-- Product Info -->
						<div class="space-y-4">
							<div>
								<span
									class="inline-block text-xs font-semibold text-blue-600 uppercase bg-blue-50 px-3 py-1 rounded-full"
								>
									{{ selectedProduct.category }}
								</span>
							</div>

							<h4 class="text-2xl font-bold text-gray-900">
								{{ selectedProduct.name1 }}
							</h4>

							<div class="flex items-center gap-4">
								<span class="text-3xl font-bold text-blue-600">
									₱ {{ formatPrice(selectedProduct.price) }}
								</span>
								<span
									class="text-sm font-medium px-3 py-1 rounded-full"
									:class="{
										'bg-green-100 text-green-600':
											selectedProduct.stock_level > 10,
										'bg-orange-100 text-orange-600':
											selectedProduct.stock_level <= 10 &&
											selectedProduct.stock_level > 0,
										'bg-red-100 text-red-600':
											selectedProduct.stock_level === 0,
									}"
								>
									{{
										selectedProduct.stock_level > 10
											? "In Stock"
											: selectedProduct.stock_level > 0
												? `Low Stock (${selectedProduct.stock_level})`
												: "Out of Stock"
									}}
								</span>
							</div>

							<div class="border-t pt-4">
								<h5 class="font-semibold text-gray-900 mb-2">
									Product Information
								</h5>
								<dl class="grid grid-cols-2 gap-2 text-sm">
									<dt class="text-gray-600">SKU:</dt>
									<dd class="font-medium text-gray-900">
										{{ selectedProduct.sku }}
									</dd>
									<dt class="text-gray-600">Category:</dt>
									<dd class="font-medium text-gray-900 capitalize">
										{{ selectedProduct.category }}
									</dd>
									<dt class="text-gray-600">Available Stock:</dt>
									<dd class="font-medium text-gray-900">
										{{ selectedProduct.stock_level }} units
									</dd>
								</dl>
							</div>

							<div class="border-t pt-4">
								<div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
									<p class="text-sm text-yellow-800 font-medium">
										⚠️ Pre-order for pickup only at our Cagayan de Oro branch
									</p>
								</div>
							</div>

							<div class="flex gap-3 pt-4">
								<Button
									@click="closeProductDetails"
									variant="outline"
									class="flex-1"
								>
									Close
								</Button>
								<Button
									@click="addToPreOrderFromDetails"
									variant="solid"
									class="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
									:loading="addingToCart[selectedProduct.sku]"
									:disabled="selectedProduct.stock_level === 0"
								>
									{{
										selectedProduct.stock_level === 0
											? "Out of Stock"
											: "Add to Pre-Order"
									}}
								</Button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Success Message -->
		<div
			v-if="showSuccessMessage"
			class="fixed bottom-4 left-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-40"
		>
			Item added to pre-order cart successfully!
		</div>

		<!-- Footer -->
		<footer class="bg-gray-900 text-white py-8">
			<div class="container mx-auto px-4">
				<div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
					<div class="md:col-span-2">
						<h3 class="text-xl font-bold mb-4">RG28 Motors</h3>
						<p class="text-gray-400 mb-4">
							Your trusted partner for quality motorcycle parts and accessories in
							Cagayan de Oro.
						</p>
					</div>
					<div>
						<h4 class="font-bold mb-4">Quick Links</h4>
						<ul class="space-y-2 text-gray-400">
							<li><a href="#" class="hover:text-white">Shop</a></li>
							<li><a href="#" class="hover:text-white">Categories</a></li>
							<li><a href="#" class="hover:text-white">About Us</a></li>
							<li><a href="#" class="hover:text-white">Contact</a></li>
						</ul>
					</div>
					<div>
						<h4 class="font-bold mb-4">Contact</h4>
						<p class="text-gray-400 text-sm">
							Cagayan de Oro City<br />
							Phone: (123) 456-7890<br />
							Email: info@rg28motors.com
						</p>
					</div>
				</div>
				<div class="text-center mt-4 pt-4 border-t border-gray-700">
					<p>&copy; 2025 RG28 Motors. All rights reserved.</p>
				</div>
			</div>
		</footer>
		<!-- 
		<RoleSwitcher /> -->
	</div>
</template>

<script setup lang="ts">
import { useCustomerHome } from "@/composables/pages/useCustomerHome";
import RoleSwitcher from "@/components/RoleSwitcher.vue";

const {
	searchQuery,
	cartItemCount,
	featuredProducts,
	loadingFeatured,
	addingToCart,
	showSuccessMessage,
	showProductDetails,
	selectedProduct,
	handleSearch,
	scrollToProducts,
	addToPreOrder,
	formatPrice,
	openProductDetails,
	closeProductDetails,
	addToPreOrderFromDetails,
	logout,
} = useCustomerHome();
</script>

<style scoped>
.container {
	max-width: 1200px;
}
</style>

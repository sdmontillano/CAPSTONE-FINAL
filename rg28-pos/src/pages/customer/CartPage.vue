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
					<span class="text-gray-900">Shopping Cart</span>
				</div>
			</div>
		</div>

		<!-- Main Content -->
		<main class="flex-1 max-w-7xl mx-auto px-4 py-8">
			<div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
				<!-- Cart Items Section -->
				<div class="lg:col-span-2">
					<div class="bg-white rounded-lg shadow p-6">
						<h2 class="text-2xl font-bold text-gray-900 mb-4">
							Your Pre-Order Cart ({{ cartItemCount }} items)
						</h2>

						<!-- Important Notice -->
						<div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
							<p class="text-sm text-yellow-800">
								<span class="font-semibold">**Important:**</span> This is a
								pre-order for pickup only. No delivery options available.
							</p>
						</div>

						<!-- Empty Cart -->
						<div v-if="cartItems.length === 0" class="text-center py-12">
							<svg
								class="w-24 h-24 mx-auto text-gray-300 mb-4"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
								/>
							</svg>
							<p class="text-gray-500 text-lg mb-4">Your cart is empty</p>
							<router-link to="/customer">
								<Button
									variant="solid"
									class="bg-blue-600 hover:bg-blue-700 text-white"
								>
									Start Shopping
								</Button>
							</router-link>
						</div>

						<!-- Cart Items List -->
						<div v-else class="space-y-4">
							<div
								v-for="item in cartItems"
								:key="item.sku"
								class="flex gap-4 pb-4 border-b last:border-b-0"
							>
								<!-- Product Image -->
								<div
									class="w-24 h-24 bg-gray-100 rounded flex items-center justify-center flex-shrink-0 overflow-hidden"
								>
									<img
										:src="item.product_image || placeholderImage"
										:alt="item.name"
										class="w-full h-full object-cover"
										@error="(e) => (e.target.src = placeholderImage)"
									/>
								</div>
								<!-- Product Details -->
								<div class="flex-1">
									<h3 class="font-semibold text-gray-900 mb-1">
										{{ item.name }}
									</h3>
									<p class="text-sm text-gray-600 mb-3">
										₱ {{ formatPrice(item.price) }}
									</p>

									<!-- Quantity Controls -->
									<div class="flex items-center gap-3">
										<button
											@click="updateQuantity(item.sku, item.quantity - 1)"
											class="w-8 h-8 border border-gray-300 rounded hover:bg-gray-100 flex items-center justify-center"
											:disabled="item.quantity <= 1"
										>
											-
										</button>
										<span class="w-12 text-center font-medium">{{
											item.quantity
										}}</span>
										<button
											@click="updateQuantity(item.sku, item.quantity + 1)"
											class="w-8 h-8 border border-gray-300 rounded hover:bg-gray-100 flex items-center justify-center"
											:disabled="item.quantity >= (item.stock_level || 999)"
										>
											+
										</button>
										<button
											@click="removeFromCart(item.sku)"
											class="text-red-600 text-sm hover:underline ml-4"
										>
											Remove
										</button>
									</div>
								</div>

								<!-- Item Total -->
								<div class="text-right">
									<p class="font-bold text-gray-900 text-lg">
										₱ {{ formatPrice(item.price * item.quantity) }}
									</p>
								</div>
							</div>
						</div>

						<!-- Continue Shopping Link -->
						<div v-if="cartItems.length > 0" class="mt-6">
							<router-link
								to="/customer"
								class="text-blue-600 hover:underline text-sm inline-flex items-center gap-1"
							>
								<span>←</span> Continue Pre-Ordering
							</router-link>
						</div>
					</div>
				</div>

				<!-- Order Summary Section -->
				<div class="lg:col-span-1">
					<div class="bg-white rounded-lg shadow p-6 sticky top-24">
						<h3 class="text-xl font-bold text-gray-900 mb-6">Order Summary</h3>

						<!-- Summary Details -->
						<div class="space-y-3 mb-6">
							<div class="flex justify-between text-gray-700">
								<span>Subtotal:</span>
								<span>₱ {{ formatPrice(cartSubtotal) }}</span>
							</div>
							<div class="flex justify-between text-gray-700">
								<span>Pickup Fee:</span>
								<span class="font-semibold text-green-600">FREE</span>
							</div>
						</div>

						<!-- Total -->
						<div class="border-t border-b py-4 mb-6">
							<div class="flex justify-between items-center">
								<span class="text-xl font-bold text-gray-900">Total:</span>
								<span class="text-2xl font-bold text-gray-900">
									₱ {{ formatPrice(cartTotal) }}
								</span>
							</div>
						</div>

						<!-- Discount/Coupon Code -->
						<div class="mb-6">
							<input
								v-model="couponCode"
								type="text"
								placeholder="Apply Discount/Coupon Code"
								class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
							/>
							<Button
								@click="applyCoupon"
								variant="outline"
								class="w-full border-gray-300"
								:disabled="!couponCode"
							>
								Apply Coupon
							</Button>
						</div>

						<!-- Checkout Button -->
						<Button
							@click="showCheckoutConfirmation"
							variant="solid"
							class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold"
							:disabled="cartItems.length === 0"
						>
							Proceed to Pre-Order Checkout
						</Button>

						<!-- Pickup Notice -->
						<p class="text-xs text-gray-500 text-center mt-4">
							Pickup available at our Cagayan de Oro branch
						</p>
					</div>
				</div>
			</div>
		</main>

		<!-- Checkout Confirmation Dialog -->
		<div
			v-if="showConfirmCheckout"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
			@click.self="showConfirmCheckout = false"
		>
			<div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
				<h3 class="text-xl font-bold text-gray-900 mb-4">Confirm Checkout</h3>
				<p class="text-gray-600 mb-6">
					Are you sure you want to proceed to checkout with {{ cartItemCount }} item(s)
					for a total of ₱{{ formatPrice(cartTotal) }}?
				</p>
				<div class="flex gap-3">
					<button
						@click="showConfirmCheckout = false"
						class="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
					>
						Cancel
					</button>
					<button
						@click="confirmCheckout"
						class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
					>
						Yes, Proceed
					</button>
				</div>
			</div>
		</div>

		<!-- Checkout Modal -->
		<div
			v-if="showCheckoutModal"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
			@click.self="showCheckoutModal = false"
		>
			<div
				class="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
			>
				<div class="p-6">
					<div class="flex justify-between items-center mb-6">
						<h3 class="text-2xl font-bold text-gray-900">Confirm Pre-Order</h3>
						<button
							@click="showCheckoutModal = false"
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

					<div class="space-y-6">
						<!-- Order Summary -->
						<div>
							<h4 class="font-semibold text-gray-900 mb-3">Order Summary</h4>
							<div class="bg-gray-50 p-4 rounded-lg space-y-2">
								<div
									v-for="item in cartItems"
									:key="item.sku"
									class="flex justify-between text-sm"
								>
									<span>{{ item.name }} (x{{ item.quantity }})</span>
									<span>₱ {{ formatPrice(item.price * item.quantity) }}</span>
								</div>
								<div class="border-t pt-2 mt-2 flex justify-between font-bold">
									<span>Total:</span>
									<span>₱ {{ formatPrice(cartTotal) }}</span>
								</div>
							</div>
						</div>

						<!-- Payment Method -->
						<div>
							<label class="block text-sm font-medium text-gray-700 mb-2">
								Payment Method (at pickup)
							</label>
							<select
								v-model="checkoutForm.paymentMethod"
								class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							>
								<option value="Cash">Cash</option>
								<option value="Card">Card</option>
								<option value="QR Code">QR Code / GCash</option>
							</select>
						</div>

						<!-- Additional Notes -->
						<div>
							<label class="block text-sm font-medium text-gray-700 mb-2">
								Additional Notes (Optional)
							</label>
							<textarea
								v-model="checkoutForm.notes"
								rows="3"
								class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								placeholder="Any special instructions?"
							></textarea>
						</div>

						<!-- Important Notice -->
						<div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
							<h5 class="font-semibold text-blue-900 mb-2">Important Notice:</h5>
							<ul class="text-sm text-blue-800 space-y-1 list-disc list-inside">
								<li>This is a PRE-ORDER. Payment will be made at pickup.</li>
								<li>
									Please visit our Cagayan de Oro branch to claim and pay for
									your items.
								</li>
								<li>We will notify you when your order is ready for pickup.</li>
								<li>
									You will receive an Order ID - please present this when
									claiming.
								</li>
								<li>
									If you have a loyalty card, bring it to earn/redeem points!
								</li>
							</ul>
						</div>

						<!-- Action Buttons -->
						<div class="flex gap-3">
							<Button
								@click="showCheckoutModal = false"
								variant="outline"
								class="flex-1"
							>
								Cancel
							</Button>
							<Button
								@click="confirmPreOrder"
								:loading="processingCheckout"
								variant="solid"
								class="flex-1 bg-green-600 hover:bg-green-700 text-white"
							>
								Confirm Pre-Order
							</Button>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Success Dialog -->
		<div
			v-if="showSuccessDialog"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
		>
			<div class="bg-white rounded-lg shadow-xl max-w-lg w-full p-8 text-center">
				<div class="mb-6">
					<div
						class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
					>
						<svg
							class="w-8 h-8 text-green-600"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M5 13l4 4L19 7"
							/>
						</svg>
					</div>
					<h3 class="text-2xl font-bold text-gray-900 mb-2">Pre-Order Confirmed!</h3>
					<p class="text-gray-600 mb-4">Your pre-order has been successfully placed.</p>
				</div>

				<div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
					<p class="text-sm font-semibold text-blue-900 mb-2">Order ID:</p>
					<p class="text-2xl font-bold text-blue-600 font-mono tracking-wider">
						{{ orderIdResult }}
					</p>
				</div>

				<div class="text-left bg-gray-50 rounded-lg p-4 mb-6">
					<h4 class="font-semibold text-gray-900 mb-3">Next Steps:</h4>
					<ol class="text-sm text-gray-700 space-y-2 list-decimal list-inside">
						<li>
							Visit our <strong>Cagayan de Oro branch</strong> to claim your order
						</li>
						<li>
							Present your <strong>Order ID: {{ orderIdResult }}</strong>
						</li>
						<li>Complete payment at the counter</li>
						<li>Bring your loyalty card to earn/redeem points!</li>
					</ol>
				</div>

				<p class="text-xs text-gray-500 mb-6">
					You will receive a notification when your order is ready for pickup.
				</p>

				<Button
					@click="closeSuccessDialog"
					variant="solid"
					class="w-full bg-blue-600 hover:bg-blue-700 text-white"
				>
					Go to My Account
				</Button>
			</div>
		</div>

		<!-- Footer -->
		<footer class="bg-gray-900 text-white py-8 mt-auto">
			<div class="max-w-7xl mx-auto px-4">
				<div class="text-center mb-4">
					<div class="flex justify-center space-x-6 mb-4">
						<a href="#" class="text-gray-400 hover:text-white text-sm"
							>Privacy Policy</a
						>
						<a href="#" class="text-gray-400 hover:text-white text-sm"
							>Terms of Service</a
						>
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
					<p class="text-sm text-gray-400">
						&copy; 2025 RG28 Motors. All rights reserved.
					</p>
				</div>
			</div>
		</footer>
		<!-- 
		<RoleSwitcher /> -->
	</div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useCartPage } from "@/composables/pages/useCartPage";
import AppNavigation from "@/components/AppNavigation.vue";
import RoleSwitcher from "@/components/RoleSwitcher.vue";
import placeholderImage from "@/assets/images/logo.jpg";

const couponCode = ref("");
const showConfirmCheckout = ref(false);

const {
	cartItems,
	cartItemCount,
	cartSubtotal,
	cartTotal,
	showCheckoutModal,
	showSuccessDialog,
	processingCheckout,
	orderIdResult,
	checkoutForm,
	updateQuantity,
	removeFromCart,
	proceedToCheckout,
	confirmPreOrder,
	closeSuccessDialog,
	formatPrice,
	getCategoryLabel,
} = useCartPage();

const showCheckoutConfirmation = () => {
	if (cartItems.value.length === 0) return;
	showConfirmCheckout.value = true;
};

const confirmCheckout = () => {
	showConfirmCheckout.value = false;
	proceedToCheckout();
};

const applyCoupon = () => {
	// TODO: Implement coupon functionality
	alert("Coupon functionality coming soon!");
};
</script>

<style scoped>
.container {
	max-width: 1200px;
}
</style>

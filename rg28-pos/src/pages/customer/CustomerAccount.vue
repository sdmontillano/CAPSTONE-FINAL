<template>
	<div class="min-h-screen bg-gray-50 flex flex-col">
		<!-- Header -->
		<AppNavigation />

		<main class="flex-1 container mx-auto px-4 py-6">
			<!-- Breadcrumb -->
			<div class="text-sm text-gray-600 mb-4">
				<router-link to="/" class="hover:text-blue-600">Home</router-link>
				<span class="mx-2">></span>
				<span class="text-gray-900">My Account</span>
			</div>
			<h2 class="text-2xl font-bold text-gray-900 mb-6">
				Welcome, {{ userName || "Customer" }}!
			</h2>
			<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
				<div class="bg-white p-6 rounded-lg shadow text-center">
					<h3 class="text-gray-600 text-sm font-medium mb-2">Your Loyalty Points</h3>
					<p class="text-4xl font-bold text-blue-600 mb-1">
						{{ formatNumber(loyaltyPoints) }}
					</p>
					<p class="text-sm text-gray-500">
						Equivalent to ₱ {{ formatPrice(loyaltyPoints) }}
					</p>
				</div>
				<div class="bg-white p-6 rounded-lg shadow text-center">
					<h3 class="text-gray-600 text-sm font-medium mb-2">
						Pre-orders Pending Pickup
					</h3>
					<p class="text-4xl font-bold text-orange-600 mb-1">
						{{ pendingPickupCount }}
					</p>
					<p class="text-sm text-gray-500">
						Order
						{{
							pendingPickupOrders.length > 0
								? `#${pendingPickupOrders[0].name}`
								: "-"
						}}
					</p>
				</div>
				<div class="bg-white p-6 rounded-lg shadow text-center">
					<h3 class="text-gray-600 text-sm font-medium mb-2">Total Pre-orders</h3>
					<p class="text-4xl font-bold text-green-600 mb-1">
						{{ totalPreOrdersCount }}
					</p>
					<p class="text-sm text-gray-500">Across all time</p>
				</div>
			</div>
			<div class="bg-white rounded-lg shadow p-6 mb-8">
				<h3 class="text-xl font-bold text-gray-900 mb-4">Recent Pre-orders</h3>
				<div v-if="loading" class="text-center py-8">
					<div
						class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"
					></div>
					<p class="text-gray-600 mt-4">Loading your orders...</p>
				</div>

				<div v-else-if="allPreOrders.length === 0" class="text-center py-8">
					<p class="text-gray-500">No pre-orders yet</p>
					<router-link to="/">
						<Button variant="solid"> Start Shopping </Button>
					</router-link>
				</div>

				<div v-else class="space-y-4">
					<div
						v-for="order in displayedPreOrders"
						:key="order.name"
						class="flex items-center gap-4 border-b pb-4 last:border-b-0"
					>
						<!-- Order Product Image -->
						<div
							class="w-16 h-16 bg-gray-100 rounded flex items-center justify-center flex-shrink-0 overflow-hidden"
						>
							<img
								v-if="order.first_product_image"
								:src="order.first_product_image"
								:alt="`Order ${order.name}`"
								class="w-full h-full object-cover"
							/>
							<svg
								v-else
								class="w-8 h-8 text-gray-400"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
								/>
							</svg>
						</div>

						<!-- Order Details -->
						<div class="flex-1">
							<h4 class="font-semibold text-gray-900">Order #{{ order.name }}</h4>
							<p class="text-sm text-gray-600">
								Date: {{ formatDate(order.date) }} | Total: ₱
								{{ orderTotals[order.name] || "Loading..." }}
							</p>
							<p
								class="text-sm font-medium"
								:class="{
									'text-green-600': order.claimed === 1,
									'text-orange-600': order.claimed === 0,
								}"
							>
								Status:
								{{ order.claimed === 1 ? "Claimed" : "Ready for Pickup" }}
							</p>
						</div>

						<!-- View Order Button -->
						<Button
							@click="viewOrderDetails(order.name)"
							variant="outline"
							size="sm"
							class="border-blue-600 text-blue-600 hover:bg-blue-50"
						>
							View Order
						</Button>
					</div>
				</div>

				<div v-if="hasMoreOrders" class="mt-6 text-center">
					<Button
						@click="loadMoreOrders"
						variant="outline"
						class="border-blue-600 text-blue-600 hover:bg-blue-50"
					>
						Load More Orders ({{ allPreOrders.length - displayedOrdersCount }} more)
					</Button>
				</div>
			</div>

			<!-- Your Account Section -->
			<div class="bg-white rounded-lg shadow p-6">
				<h3 class="text-xl font-bold text-gray-900 mb-4">Your Account</h3>

				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<button
						@click="showAccountInfo = true"
						class="text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
					>
						<span class="font-medium text-gray-900">Manage Account Information</span>
					</button>

					<button
						@click="showLoyaltyDetails = true"
						class="text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
					>
						<span class="font-medium text-gray-900">Loyalty Program Details</span>
					</button>

					<button
						@click="showFeedback = true"
						class="text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
					>
						<span class="font-medium text-gray-900">Give Product Feedback</span>
					</button>
				</div>
			</div>
		</main>

		<!-- Footer -->
		<footer class="bg-gray-900 text-white py-8 mt-auto">
			<div class="container mx-auto px-4">
				<div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
					<div>
						<h3 class="text-lg font-bold mb-4">About RG28 Motors</h3>
						<p class="text-sm text-gray-400">
							Your trusted partner for quality auto parts and accessories in Cagayan
							de Oro.
						</p>
					</div>
					<div>
						<h3 class="text-lg font-bold mb-4">Quick Links</h3>
						<ul class="space-y-2 text-sm text-gray-400">
							<li><router-link to="/customer">Shop</router-link></li>
							<li>Categories</li>
							<li>About Us</li>
							<li>Contact</li>
						</ul>
					</div>
					<div>
						<h3 class="text-lg font-bold mb-4">Contact Us</h3>
						<p class="text-sm text-gray-400">
							Cagayan de Oro City<br />
							Phone: (123) 456-7890<br />
							Email: info@rg28motors.com
						</p>
					</div>
				</div>

				<div class="border-t border-gray-800 pt-6">
					<div class="flex flex-col sm:flex-row justify-between items-center">
						<p class="text-sm text-gray-400">
							&copy; 2025 RG28 Motors. All rights reserved.
						</p>
						<div class="flex space-x-4 mt-4 sm:mt-0">
							<a href="#" class="text-gray-400 hover:text-white">Privacy Policy</a>
							<a href="#" class="text-gray-400 hover:text-white">Terms of Service</a>
							<a href="#" class="text-gray-400 hover:text-white">FAQs</a>
						</div>
					</div>
					<div class="flex justify-center space-x-4 mt-4">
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
				</div>
			</div>
		</footer>

		<!-- Order Details Modal -->
		<div
			v-if="showOrderDetails"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
			@click.self="showOrderDetails = false"
		>
			<div
				class="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
			>
				<div class="p-6">
					<div class="flex justify-between items-center mb-6">
						<h3 class="text-2xl font-bold text-gray-900">Order Details</h3>
						<button
							@click="showOrderDetails = false"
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

					<div v-if="selectedOrder" class="space-y-4">
						<div class="bg-gray-50 p-4 rounded-lg">
							<h4 class="font-semibold text-gray-900 mb-2">
								Order #{{ selectedOrder.order_id }}
							</h4>
							<div class="text-sm space-y-1">
								<p>
									<span class="text-gray-600">Date:</span>
									{{ formatDate(selectedOrder.date) }}
								</p>
								<p>
									<span class="text-gray-600">Customer:</span>
									{{ selectedOrder.user_account }}
								</p>
								<p>
									<span class="text-gray-600">Payment Method:</span>
									{{ selectedOrder.payment }}
								</p>
								<p>
									<span class="text-gray-600">Status:</span>
									<span
										:class="{
											'text-green-600': selectedOrder.claimed === 1,
											'text-orange-600': selectedOrder.claimed === 0,
										}"
									>
										{{
											selectedOrder.claimed === 1
												? "Claimed"
												: "Pending Pickup"
										}}
									</span>
								</p>
								<p>
									<span class="text-gray-600">Expiry:</span>
									{{ formatDate(selectedOrder.expiry) }}
								</p>
							</div>
						</div>

						<div>
							<h5 class="font-semibold text-gray-900 mb-2">Ordered Items:</h5>
							<p class="text-sm text-gray-700">
								{{ selectedOrder.ordered_item }}
							</p>

							<div
								v-if="selectedOrder.items && selectedOrder.items.length > 0"
								class="mt-4"
							>
								<table class="w-full text-sm">
									<thead>
										<tr class="border-b">
											<th class="text-left py-2">Product</th>
											<th class="text-center py-2">Qty</th>
											<th class="text-right py-2">Subtotal</th>
										</tr>
									</thead>
									<tbody>
										<tr
											v-for="(item, index) in selectedOrder.items"
											:key="index"
											class="border-b"
										>
											<td class="py-2">{{ item.product_id }}</td>
											<td class="text-center py-2">{{ item.quality }}</td>
											<td class="text-right py-2">
												₱ {{ formatPrice(item.subtotal) }}
											</td>
										</tr>
									</tbody>
								</table>
							</div>
						</div>

						<div class="border-t pt-4">
							<Button
								@click="showOrderDetails = false"
								variant="outline"
								class="w-full"
							>
								Close
							</Button>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Loyalty Details Modal -->
		<div
			v-if="showLoyaltyDetails"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
			@click.self="showLoyaltyDetails = false"
		>
			<div
				class="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
			>
				<div class="p-6">
					<div class="flex justify-between items-center mb-6">
						<h3 class="text-2xl font-bold text-gray-900">Loyalty Program Details</h3>
						<button
							@click="showLoyaltyDetails = false"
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

					<div v-if="customerLoyalty" class="space-y-6">
						<div
							class="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-lg"
						>
							<div class="flex justify-between items-start">
								<div>
									<p class="text-sm opacity-90">Your Points Balance</p>
									<p class="text-4xl font-bold mt-2">
										{{
											formatNumber(
												Number(customerLoyalty.points_balance || 0),
											)
										}}
									</p>
									<p class="text-sm mt-2 opacity-90">
										Worth ₱
										{{
											formatPrice(
												Number(customerLoyalty.points_balance || 0),
											)
										}}
									</p>
								</div>
								<div class="text-right">
									<p class="text-sm opacity-90">Tier</p>
									<p class="text-2xl font-bold mt-1">
										{{ customerLoyalty.tier || "Bronze" }}
									</p>
								</div>
							</div>
						</div>

						<div>
							<h4 class="font-semibold text-gray-900 mb-3">Tier Benefits</h4>
							<div class="space-y-2 text-sm">
								<div class="flex justify-between p-3 bg-gray-50 rounded">
									<span>Bronze (0+ points)</span>
									<span class="font-semibold">1.0x multiplier</span>
								</div>
								<div class="flex justify-between p-3 bg-gray-50 rounded">
									<span>Silver (1,000+ points)</span>
									<span class="font-semibold">1.2x multiplier</span>
								</div>
								<div class="flex justify-between p-3 bg-gray-50 rounded">
									<span>Gold (5,000+ points)</span>
									<span class="font-semibold">1.5x multiplier</span>
								</div>
								<div class="flex justify-between p-3 bg-gray-50 rounded">
									<span>Platinum (10,000+ points)</span>
									<span class="font-semibold">2.0x multiplier</span>
								</div>
							</div>
						</div>

						<div>
							<h4 class="font-semibold text-gray-900 mb-2">How It Works</h4>
							<ul class="space-y-2 text-sm text-gray-700">
								<li>• Earn 1 point for every ₱1 spent (multiplied by tier)</li>
								<li>• Redeem points at checkout (1 point = ₱1 discount)</li>
								<li>• Points never expire</li>
								<li>• Automatic tier upgrades when you reach milestones</li>
							</ul>
						</div>

						<div>
							<h4 class="font-semibold text-gray-900 mb-2">Your Stats</h4>
							<div class="grid grid-cols-2 gap-4 text-sm">
								<div class="p-3 bg-gray-50 rounded">
									<p class="text-gray-600">Total Earned</p>
									<p class="text-lg font-semibold">
										{{
											formatNumber(customerLoyalty.total_points_earned || 0)
										}}
									</p>
								</div>
								<div class="p-3 bg-gray-50 rounded">
									<p class="text-gray-600">Total Redeemed</p>
									<p class="text-lg font-semibold">
										{{
											formatNumber(
												customerLoyalty.total_points_redeemed || 0,
											)
										}}
									</p>
								</div>
							</div>
						</div>
					</div>

					<div v-else class="text-center py-8">
						<p class="text-gray-500">
							You don't have a loyalty card yet. Contact us to enroll!
						</p>
					</div>

					<div class="mt-6">
						<Button
							@click="showLoyaltyDetails = false"
							variant="outline"
							class="w-full"
						>
							Close
						</Button>
					</div>
				</div>
			</div>
		</div>

		<!-- Account Info Modal -->
		<div
			v-if="showAccountInfo"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
			@click.self="showAccountInfo = false"
		>
			<div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
				<div class="flex justify-between items-center mb-6">
					<h3 class="text-xl font-bold text-gray-900">Account Information</h3>
					<button
						@click="showAccountInfo = false"
						class="text-gray-400 hover:text-gray-600"
					>
						<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>
				</div>

				<div class="space-y-4 mb-6">
					<div>
						<label class="block text-sm font-medium text-gray-700 mb-1">Name</label>
						<input
							type="text"
							:value="userName"
							disabled
							class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
						/>
					</div>
					<div>
						<label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
						<input
							type="email"
							:value="userEmail"
							disabled
							class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
						/>
					</div>
				</div>

				<div class="border-t pt-4">
					<button
						@click="
							showChangePassword = true;
							showAccountInfo = false;
						"
						class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition mb-3"
					>
						Change Password
					</button>
					<Button @click="showAccountInfo = false" variant="outline" class="w-full">
						Close
					</Button>
				</div>
			</div>
		</div>

		<!-- Change Password Modal -->
		<div
			v-if="showChangePassword"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
			@click.self="showChangePassword = false"
		>
			<div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
				<div class="flex justify-between items-center mb-6">
					<h3 class="text-xl font-bold text-gray-900">Change Password</h3>
					<button
						@click="showChangePassword = false"
						class="text-gray-400 hover:text-gray-600"
					>
						<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>
				</div>

				<form @submit.prevent="handleChangePassword" class="space-y-4">
					<div>
						<label class="block text-sm font-medium text-gray-700 mb-1">
							Current Password
						</label>
						<input
							v-model="passwordForm.currentPassword"
							type="password"
							required
							class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
							placeholder="Enter current password"
						/>
					</div>

					<div>
						<label class="block text-sm font-medium text-gray-700 mb-1">
							New Password
						</label>
						<input
							v-model="passwordForm.newPassword"
							type="password"
							required
							minlength="6"
							class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
							placeholder="Enter new password (min 6 characters)"
						/>
					</div>

					<div>
						<label class="block text-sm font-medium text-gray-700 mb-1">
							Confirm New Password
						</label>
						<input
							v-model="passwordForm.confirmPassword"
							type="password"
							required
							minlength="6"
							class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
							placeholder="Confirm new password"
						/>
					</div>

					<div v-if="passwordError" class="text-sm text-red-600">
						{{ passwordError }}
					</div>

					<div v-if="passwordSuccess" class="text-sm text-green-600">
						{{ passwordSuccess }}
					</div>

					<div class="flex gap-3 pt-4">
						<Button
							type="button"
							@click="showChangePassword = false"
							variant="outline"
							class="flex-1"
						>
							Cancel
						</Button>
						<Button
							type="submit"
							:disabled="changingPassword"
							variant="solid"
							class="flex-1 bg-blue-600 hover:bg-blue-700"
						>
							{{ changingPassword ? "Changing..." : "Change Password" }}
						</Button>
					</div>
				</form>
			</div>
		</div>

		<!-- Feedback Modal (Placeholder) -->
		<div
			v-if="showFeedback"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
			@click.self="showFeedback = false"
		>
			<div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
				<h3 class="text-xl font-bold mb-4">Product Feedback</h3>
				<textarea
					class="w-full p-3 border rounded-lg mb-4"
					rows="4"
					placeholder="Share your feedback about our products..."
				></textarea>
				<div class="flex gap-3">
					<Button @click="showFeedback = false" variant="outline" class="flex-1">
						Cancel
					</Button>
					<Button
						@click="submitFeedback"
						variant="solid"
						class="flex-1 bg-blue-600 hover:bg-blue-700"
					>
						Submit
					</Button>
				</div>
			</div>
		</div>

		<!-- <RoleSwitcher /> -->
	</div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/composables/auth/useAuth";
import { useCart } from "@/composables/cart/useCart";
import { usePreOrders } from "@/composables/orders/usePreOrders";
import { useLoyalty } from "@/composables/loyalty/useLoyalty";
import { userResource } from "@/data/user";
import { call } from "frappe-ui";
import AppNavigation from "@/components/AppNavigation.vue";
import RoleSwitcher from "@/components/RoleSwitcher.vue";

const router = useRouter();
const { logout } = useAuth();
const { cartItemCount } = useCart();
const { preOrders, fetchCustomerPreOrders, getPreOrderDetails } = usePreOrders();
const { customerLoyalty, getCustomerLoyalty } = useLoyalty();

// State
const loading = ref(true);
const userName = ref("");
const userEmail = ref("");
const loyaltyPoints = ref(0);
const showOrderDetails = ref(false);
const showLoyaltyDetails = ref(false);
const showAccountInfo = ref(false);
const showFeedback = ref(false);
const showChangePassword = ref(false);
const selectedOrder = ref<any>(null);
const displayedOrdersCount = ref(5);

// Password change state
const changingPassword = ref(false);
const passwordError = ref("");
const passwordSuccess = ref("");
const passwordForm = ref({
	currentPassword: "",
	newPassword: "",
	confirmPassword: "",
});

// Computed
const allPreOrders = computed(() => preOrders.value || []);

const displayedPreOrders = computed(() => {
	return allPreOrders.value.slice(0, displayedOrdersCount.value);
});

const hasMoreOrders = computed(() => {
	return allPreOrders.value.length > displayedOrdersCount.value;
});

const totalPreOrdersCount = computed(() => allPreOrders.value.length);

const pendingPickupOrders = computed(() => {
	return allPreOrders.value.filter((order: any) => order.claimed === 0);
});

const pendingPickupCount = computed(() => pendingPickupOrders.value.length);

// Methods
const loadMoreOrders = () => {
	displayedOrdersCount.value += 5;
};

const handleLogout = async () => {
	await logout();
	router.push({ name: "Login" });
};

const formatPrice = (value: number) => {
	return value.toLocaleString("en-PH", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
};

const formatNumber = (value: number) => {
	return value.toLocaleString("en-PH");
};

const formatDate = (dateString: string) => {
	if (!dateString) return "-";
	const date = new Date(dateString);
	return date.toLocaleDateString("en-US", {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	});
};

const formatOrderTotal = async (order: any) => {
	// Get order details with items to calculate total
	try {
		const details = await call("pos.api.get_pre_order_details", {
			order_id: order.name,
		});

		if (details.items && details.items.length > 0) {
			const total = details.items.reduce((sum: number, item: any) => {
				return sum + (item.subtotal || 0);
			}, 0);
			return formatPrice(total);
		}
	} catch (error) {
		console.error("Error calculating order total:", error);
	}
	return "0.00";
};

// Cache for order totals to avoid repeated API calls
const orderTotals = ref<Record<string, string>>({});

const getOrderTotal = async (orderId: string) => {
	if (!orderTotals.value[orderId]) {
		try {
			const details = await call("pos.api.get_pre_order_details", {
				order_id: orderId,
			});

			if (details.items && details.items.length > 0) {
				const total = details.items.reduce((sum: number, item: any) => {
					return sum + (item.subtotal || 0);
				}, 0);
				orderTotals.value[orderId] = formatPrice(total);
			} else {
				orderTotals.value[orderId] = "0.00";
			}
		} catch (error) {
			console.error("Error fetching order total:", error);
			orderTotals.value[orderId] = "0.00";
		}
	}
	return orderTotals.value[orderId];
};

const viewOrderDetails = async (orderId: string) => {
	try {
		const orderDetails = await getPreOrderDetails(orderId);
		selectedOrder.value = orderDetails;
		showOrderDetails.value = true;
	} catch (error) {
		console.error("Error loading order details:", error);
		alert("Failed to load order details");
	}
};

const submitFeedback = () => {
	alert("Thank you for your feedback!");
	showFeedback.value = false;
};

const handleChangePassword = async () => {
	passwordError.value = "";
	passwordSuccess.value = "";

	// Validation
	if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
		passwordError.value = "New passwords do not match";
		return;
	}

	if (passwordForm.value.newPassword.length < 6) {
		passwordError.value = "Password must be at least 6 characters long";
		return;
	}

	if (passwordForm.value.currentPassword === passwordForm.value.newPassword) {
		passwordError.value = "New password must be different from current password";
		return;
	}

	changingPassword.value = true;

	try {
		// Call Frappe's update password API
		const result = await call("frappe.core.doctype.user.user.update_password", {
			new_password: passwordForm.value.newPassword,
			old_password: passwordForm.value.currentPassword,
		});

		passwordSuccess.value = "Password changed successfully!";

		// Reset form
		passwordForm.value = {
			currentPassword: "",
			newPassword: "",
			confirmPassword: "",
		};

		// Close modal after 2 seconds
		setTimeout(() => {
			showChangePassword.value = false;
			passwordSuccess.value = "";
		}, 2000);
	} catch (error: any) {
		console.error("Error changing password:", error);
		passwordError.value =
			error?.message || "Failed to change password. Please check your current password.";
	} finally {
		changingPassword.value = false;
	}
};

// Load data on mount
onMounted(async () => {
	try {
		// Get user info
		if (userResource.data) {
			userName.value = userResource.data.full_name || userResource.data.name;
			userEmail.value = userResource.data.email;

			// Fetch customer pre-orders
			await fetchCustomerPreOrders(userEmail.value);

			// Load order totals for all orders
			if (allPreOrders.value.length > 0) {
				for (const order of allPreOrders.value) {
					await getOrderTotal(order.name);
				}
			}

			// Fetch loyalty data
			try {
				// First, get the Customer record to find the customer name
				const customerRecords = await call("frappe.client.get_list", {
					doctype: "Customer",
					filters: { user_account: userEmail.value },
					fields: ["name", "name1", "loyalty_card"],
					limit: 1,
				});

				if (customerRecords && customerRecords.length > 0) {
					const customerName = customerRecords[0].name; // The customer's name (e.g., "Clevane Villareal")

					// Now fetch loyalty card using the customer name
					await getCustomerLoyalty(customerName);

					const points = customerLoyalty.value?.points_balance;
					loyaltyPoints.value = points ? Number(points) : 0;
				} else {
					loyaltyPoints.value = 0;
				}
			} catch (error) {
				loyaltyPoints.value = 0;
			}
		}
	} catch (error) {
		console.error("Error loading account data:", error);
	} finally {
		loading.value = false;
	}
});

// Function to refresh loyalty data
const refreshLoyaltyData = async () => {
	try {
		if (userEmail.value) {
			const customerRecords = await call("frappe.client.get_list", {
				doctype: "Customer",
				filters: { user_account: userEmail.value },
				fields: ["name", "name1", "loyalty_card"],
				limit: 1,
			});

			if (customerRecords && customerRecords.length > 0) {
				const customerName = customerRecords[0].name;
				await getCustomerLoyalty(customerName);
				const points = customerLoyalty.value?.points_balance;
				loyaltyPoints.value = points ? Number(points) : 0;
				console.log("Loyalty data refreshed:", loyaltyPoints.value);
			}
		}
	} catch (error) {
		console.error("Error refreshing loyalty data:", error);
	}
};

// Handle page visibility change to refresh data when user returns
const handleVisibilityChange = () => {
	if (document.visibilityState === "visible") {
		console.log("Page became visible, refreshing loyalty data...");
		refreshLoyaltyData();
	}
};

// Add visibility change listener
document.addEventListener("visibilitychange", handleVisibilityChange);

// Also check for focus events
const handleFocus = () => {
	console.log("Window focused, refreshing loyalty data...");
	refreshLoyaltyData();
};

window.addEventListener("focus", handleFocus);

// Cleanup listeners on unmount
onUnmounted(() => {
	document.removeEventListener("visibilitychange", handleVisibilityChange);
	window.removeEventListener("focus", handleFocus);
});
</script>

<style scoped>
/* Additional custom styles if needed */
</style>

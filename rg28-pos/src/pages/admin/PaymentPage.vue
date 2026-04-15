<template>
	<div class="min-h-screen bg-gray-100 p-2 sm:p-4 md:p-6">
		<div class="max-w-4xl mx-auto">
			<!-- Header -->
			<div class="bg-white rounded-lg shadow-sm p-3 sm:p-4 mb-4 sm:mb-6">
				<div class="flex items-center justify-between flex-wrap gap-2">
					<button
						@click="goBack"
						class="flex items-center text-gray-600 hover:text-gray-900"
					>
						<svg
							class="w-5 h-5 mr-2"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M15 19l-7-7 7-7"
							/>
						</svg>
						Back to POS
					</button>
					<h1 class="text-2xl font-bold text-gray-900">Process Payment</h1>
					<div class="w-24"></div>
					<!-- Spacer for centering -->
				</div>
			</div>

			<!-- Loyalty Card Info -->
			<div v-if="paymentData?.loyalty" class="bg-white rounded-lg shadow-sm p-6 mb-6">
				<div class="flex items-center justify-between">
					<div>
						<h2 class="text-lg font-semibold text-gray-900">Loyalty Card</h2>
						<p class="text-sm text-gray-600 mt-1">
							{{ paymentData.loyalty.customer_name || "Member" }}
						</p>
					</div>
					<div class="text-right">
						<p class="text-sm text-gray-600">Available Points</p>
						<p class="text-2xl font-bold text-purple-600">
							{{ paymentData.loyalty.total_points || 0 }}
						</p>
						<p class="text-xs text-gray-500">
							(₱{{
								getPointsValue(paymentData.loyalty.total_points || 0).toFixed(2)
							}})
						</p>
					</div>
				</div>
			</div>

			<!-- Order Items -->
			<div class="bg-white rounded-lg shadow-sm p-3 sm:p-4 md:p-6 mb-4 sm:mb-6">
				<h2 class="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
					Order Items
				</h2>
				<div class="space-y-2 sm:space-y-3">
					<div
						v-for="item in paymentData?.items"
						:key="item.sku"
						class="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-lg gap-3 sm:gap-4"
					>
						<div class="flex items-center gap-4 flex-1">
							<div
								class="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0"
							>
								<img
									:src="item.product_image || placeholderImage"
									:alt="item.name1"
									class="w-full h-full object-cover"
									@error="$event.target.src = placeholderImage"
								/>
							</div>
							<div class="flex-1">
								<h3 class="font-semibold text-gray-900">{{ item.name1 }}</h3>
								<p class="text-sm text-gray-500">{{ item.sku }}</p>
								<p class="text-sm text-gray-600 mt-1">
									₱{{ item.price.toFixed(2) }} × {{ item.quantity }}
								</p>
							</div>
						</div>
						<div class="text-right">
							<p class="text-lg font-bold text-blue-600">
								₱{{ (item.price * item.quantity).toFixed(2) }}
							</p>
						</div>
					</div>
				</div>
			</div>

			<!-- Payment Summary -->
			<div class="bg-white rounded-lg shadow-sm p-6 mb-6">
				<h2 class="text-lg font-semibold text-gray-900 mb-4">Payment Summary</h2>
				<div class="space-y-3">
					<div class="flex justify-between text-gray-700">
						<span>Vatable Amount:</span>
						<span class="font-semibold">₱{{ paymentData?.subtotal.toFixed(2) }}</span>
					</div>
					<div class="flex justify-between text-gray-700">
						<span>VAT (12%):</span>
						<span class="font-semibold">₱{{ paymentData?.tax.toFixed(2) }}</span>
					</div>
					<div class="flex justify-between text-gray-700">
						<span>Sales Amount (Net):</span>
						<span class="font-semibold"
							>₱{{
								((paymentData?.subtotal || 0) - (paymentData?.tax || 0)).toFixed(2)
							}}</span
						>
					</div>

					<!-- Loyalty Points -->
					<div v-if="paymentData?.loyalty" class="pt-3 border-t">
						<label class="flex items-center justify-between mb-2">
							<span class="text-sm font-medium text-gray-700"
								>Use Loyalty Points</span
							>
							<input
								type="checkbox"
								v-model="useLoyaltyPoints"
								class="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
							/>
						</label>
						<div v-if="useLoyaltyPoints" class="space-y-2">
							<input
								v-model.number="loyaltyPointsToUse"
								type="number"
								:max="
									getMaxRedeemablePoints(
										totalAfterTax,
										paymentData.loyalty.total_points,
									)
								"
								min="0"
								placeholder="Points to use"
								class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
							/>
							<p class="text-sm text-gray-600">
								Discount: ₱{{ getPointsValue(loyaltyPointsToUse).toFixed(2) }}
							</p>
						</div>
					</div>

					<div
						class="flex justify-between text-2xl font-bold text-gray-900 pt-3 border-t-2"
					>
						<span>Total to Pay:</span>
						<span class="text-green-600">₱{{ finalTotal.toFixed(2) }}</span>
					</div>
				</div>
			</div>

			<!-- Payment Method -->
			<div class="bg-white rounded-lg shadow-sm p-6 mb-6">
				<h2 class="text-lg font-semibold text-gray-900 mb-4">Payment Method</h2>
				<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
					<button
						@click="selectedPaymentMethod = 'cash'"
						:class="[
							'p-4 rounded-lg border-2 transition',
							selectedPaymentMethod === 'cash'
								? 'border-green-600 bg-green-50'
								: 'border-gray-300 hover:border-gray-400',
						]"
					>
						<svg
							class="w-8 h-8 mx-auto mb-2"
							:class="
								selectedPaymentMethod === 'cash'
									? 'text-green-600'
									: 'text-gray-600'
							"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
							/>
						</svg>
						<p
							class="font-semibold"
							:class="
								selectedPaymentMethod === 'cash'
									? 'text-green-600'
									: 'text-gray-900'
							"
						>
							Cash
						</p>
					</button>
					<button
						@click="selectedPaymentMethod = 'card'"
						:class="[
							'p-4 rounded-lg border-2 transition',
							selectedPaymentMethod === 'card'
								? 'border-blue-600 bg-blue-50'
								: 'border-gray-300 hover:border-gray-400',
						]"
					>
						<svg
							class="w-8 h-8 mx-auto mb-2"
							:class="
								selectedPaymentMethod === 'card'
									? 'text-blue-600'
									: 'text-gray-600'
							"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
							/>
						</svg>
						<p
							class="font-semibold"
							:class="
								selectedPaymentMethod === 'card'
									? 'text-blue-600'
									: 'text-gray-900'
							"
						>
							Card
						</p>
					</button>
					<button
						@click="selectedPaymentMethod = 'gcash'"
						:class="[
							'p-4 rounded-lg border-2 transition',
							selectedPaymentMethod === 'gcash'
								? 'border-blue-600 bg-blue-50'
								: 'border-gray-300 hover:border-gray-400',
						]"
					>
						<svg
							class="w-8 h-8 mx-auto mb-2"
							:class="
								selectedPaymentMethod === 'gcash'
									? 'text-blue-600'
									: 'text-gray-600'
							"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
							/>
						</svg>
						<p
							class="font-semibold"
							:class="
								selectedPaymentMethod === 'gcash'
									? 'text-blue-600'
									: 'text-gray-900'
							"
						>
							GCash
						</p>
					</button>
				</div>

				<!-- Cash Payment -->
				<div v-if="selectedPaymentMethod === 'cash'" class="space-y-4">
					<div>
						<label class="block text-sm font-medium text-gray-700 mb-2"
							>Amount Received</label
						>
						<input
							v-model.number="amountReceived"
							type="number"
							step="0.01"
							placeholder="0.00"
							class="w-full px-4 py-3 text-lg border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
							@input="calculateChange"
						/>
					</div>
					<div
						v-if="amountReceived >= finalTotal"
						class="p-4 bg-green-50 border border-green-200 rounded-lg"
					>
						<p class="text-sm text-gray-700 mb-1">Change:</p>
						<p class="text-3xl font-bold text-green-600">
							₱{{ (amountReceived - finalTotal).toFixed(2) }}
						</p>
					</div>
					<div
						v-else-if="amountReceived > 0"
						class="p-4 bg-red-50 border border-red-200 rounded-lg"
					>
						<p class="text-sm text-red-700">
							Insufficient amount. Need ₱{{
								(finalTotal - amountReceived).toFixed(2)
							}}
							more
						</p>
					</div>
				</div>
			</div>

			<!-- Action Buttons -->
			<div class="flex gap-4">
				<button
					@click="goBack"
					class="flex-1 px-6 py-3 border-2 border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50"
				>
					Cancel
				</button>
				<button
					@click="completePayment"
					:disabled="!canCompletePayment"
					class="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
				>
					Complete Payment
				</button>
			</div>
		</div>

		<!-- Success Dialog -->
		<PaymentSuccessDialog
			:show="showSuccessDialog"
			:payment-method="selectedPaymentMethod"
			:total="finalTotal"
			:vatable-amount="paymentData?.subtotal || 0"
			:vat="paymentData?.tax || 0"
			:amount-received="amountReceived"
			:change="changeAmount"
			:loyalty-points-earned="
				paymentResult?.total ? getPointsEarned(paymentResult.total) : 0
			"
			:loyalty-points-used="useLoyaltyPoints ? loyaltyPointsToUse : 0"
			:new-loyalty-balance="newLoyaltyBalance"
			:order-id="paymentResult?.payment_id"
			@close="handleDialogClose"
			@print="handlePrintReceipt"
		/>
	</div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { call } from "frappe-ui";
import PaymentSuccessDialog from "@/components/PaymentSuccessDialog.vue";
import { usePOSSettings } from "@/composables/usePOSSettings";
import placeholderImage from "@/assets/images/logo.jpg";

const router = useRouter();
const route = useRoute();

// POS Settings
const { getPointsValue, getPointsEarned, getMaxRedeemablePoints } = usePOSSettings();

interface CartItem {
	sku: string;
	name1: string;
	price: number;
	quantity: number;
	stock_level: number;
	product_image?: string;
}

interface PaymentData {
	items: CartItem[];
	subtotal: number;
	tax: number;
	total: number;
	loyaltyCardId?: string;
	loyalty?: {
		name: string;
		total_points: number;
		tier: string;
		customer_name?: string;
	};
}

const paymentData = ref<PaymentData | null>(null);
const selectedPaymentMethod = ref<"cash" | "card" | "gcash">("cash");
const amountReceived = ref(0);
const useLoyaltyPoints = ref(false);
const loyaltyPointsToUse = ref(0);
const showSuccessDialog = ref(false);
const paymentResult = ref<any>(null);

const totalAfterTax = computed(() => {
	if (!paymentData.value) return 0;
	// Total to pay = Vatable Amount (subtotal includes everything)
	return paymentData.value.subtotal;
});

const finalTotal = computed(() => {
	let total = totalAfterTax.value;
	if (useLoyaltyPoints.value && loyaltyPointsToUse.value > 0) {
		total -= getPointsValue(loyaltyPointsToUse.value);
	}
	return Math.max(0, total);
});

const newLoyaltyBalance = computed(() => {
	if (!paymentData.value?.loyalty) return undefined;

	const currentPoints = paymentData.value.loyalty.total_points;
	const pointsUsed = useLoyaltyPoints.value ? loyaltyPointsToUse.value : 0;
	const pointsEarned = getPointsEarned(paymentData.value.subtotal);

	return currentPoints - pointsUsed + pointsEarned;
});

const canCompletePayment = computed(() => {
	if (!selectedPaymentMethod.value) return false;
	if (selectedPaymentMethod.value === "cash") {
		return amountReceived.value >= finalTotal.value;
	}
	return true; // Card and GCash don't need amount validation
});

const goBack = () => {
	if (confirm("Cancel this payment? All data will be lost.")) {
		router.push({ name: "AdminDashboard" });
	}
};

const calculateChange = () => {
	// Automatic calculation via computed property
};

const completePayment = async () => {
	if (!canCompletePayment.value || !paymentData.value) return;

	try {
		// Create order in backend
		const orderData = {
			items: paymentData.value.items,
			subtotal: paymentData.value.subtotal,
			tax: paymentData.value.tax,
			total: finalTotal.value,
			payment_method: selectedPaymentMethod.value,
			amount_received:
				selectedPaymentMethod.value === "cash" ? amountReceived.value : finalTotal.value,
			change:
				selectedPaymentMethod.value === "cash"
					? amountReceived.value - finalTotal.value
					: 0,
			loyalty_points_used: useLoyaltyPoints.value ? loyaltyPointsToUse.value : 0,
			loyalty_card_id: paymentData.value.loyaltyCardId || null,
			pre_order_id: paymentData.value.preOrder?.order_id || null, // Include pre-order ID
			customer_name: paymentData.value.customerName || null, // Add customer name
			customer_email: paymentData.value.customerEmail || null, // Add customer email
		};

		// Call backend API to create order
		const result = await call("pos.api.create_pos_order", orderData);

		// Update loyalty card balance if returned from backend
		if (
			result.updated_loyalty_balance !== null &&
			result.updated_loyalty_balance !== undefined
		) {
			console.log("Loyalty balance updated:", result.updated_loyalty_balance);

			// Update the current payment data with new balance
			if (paymentData.value?.loyalty) {
				paymentData.value.loyalty.total_points = parseInt(result.updated_loyalty_balance);
			}

			// Store updated balance in sessionStorage for AdminDashboard to pick up
			sessionStorage.setItem("updated_loyalty_balance", result.updated_loyalty_balance);
			sessionStorage.setItem("loyalty_card_id", paymentData.value?.loyaltyCardId || "");
		}

		// Store result and show success dialog
		paymentResult.value = {
			...result,
			...orderData,
		};
		showSuccessDialog.value = true;
	} catch (error) {
		console.error("Payment error:", error);
		alert("Payment failed. Please try again.");
	}
};

const handleDialogClose = () => {
	showSuccessDialog.value = false;
	// Set flag to clear loyalty card
	sessionStorage.setItem("clear_loyalty_card", "true");
	// Set flag to refresh products after payment
	sessionStorage.setItem("payment_success", "true");
	// Navigate directly to cashier tab
	router.push({ name: "AdminCashier" });
};

const handlePrintReceipt = () => {
	// TODO: Implement print receipt functionality
	window.print();
};

// Watch for checkbox changes and auto-fill max points
watch(useLoyaltyPoints, (newValue) => {
	if (newValue && paymentData.value?.loyalty) {
		// Automatically set to maximum redeemable points
		const maxPoints = getMaxRedeemablePoints(
			totalAfterTax.value,
			paymentData.value.loyalty.total_points,
		);
		loyaltyPointsToUse.value = maxPoints;
	} else {
		loyaltyPointsToUse.value = 0;
	}
});

onMounted(() => {
	// Get payment data from route params or session storage
	const storedData = sessionStorage.getItem("paymentData");
	if (storedData) {
		paymentData.value = JSON.parse(storedData);
		sessionStorage.removeItem("paymentData");
	} else {
		// No payment data, redirect back
		alert("No payment data found");
		router.push({ name: "AdminDashboard" });
	}
});
</script>

<template>
	<Transition name="dialog">
		<div
			v-if="show"
			class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
			@click.self="closeDialog"
		>
			<div
				class="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 overflow-hidden animate-bounce-in"
			>
				<!-- Success Icon -->
				<div class="bg-green-500 p-6 text-center">
					<div
						class="mx-auto w-16 h-16 bg-white rounded-full flex items-center justify-center"
					>
						<svg
							class="w-10 h-10 text-green-500"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="3"
								d="M5 13l4 4L19 7"
							/>
						</svg>
					</div>
				</div>

				<!-- Content -->
				<div class="p-6">
					<h2 class="text-2xl font-bold text-center text-gray-800 mb-2">
						Payment Successful!
					</h2>
					<p class="text-center text-gray-600 mb-6">Thank you for your purchase</p>

					<!-- Payment Details -->
					<div class="bg-gray-50 rounded-lg p-4 mb-6 space-y-2">
						<div class="flex justify-between text-sm">
							<span class="text-gray-600">Payment Method:</span>
							<span class="font-semibold text-gray-800 uppercase">{{
								paymentMethod
							}}</span>
						</div>
						<div class="flex justify-between text-sm border-t pt-2">
							<span class="text-gray-600">Vatable Amount:</span>
							<span class="font-semibold text-gray-800"
								>₱{{ formatAmount(vatableAmount || total) }}</span
							>
						</div>
						<div class="flex justify-between text-sm">
							<span class="text-gray-600">VAT (12%):</span>
							<span class="font-semibold text-gray-800"
								>₱{{ formatAmount(vat || 0) }}</span
							>
						</div>
						<div class="flex justify-between text-sm">
							<span class="text-gray-600">Sales Amount (Net):</span>
							<span class="font-semibold text-gray-800"
								>₱{{ formatAmount((vatableAmount || total) - (vat || 0)) }}</span
							>
						</div>
						<div class="flex justify-between text-sm border-t pt-2">
							<span class="text-gray-700 font-semibold">Total to Pay:</span>
							<span class="font-bold text-gray-900 text-lg"
								>₱{{ formatAmount(total) }}</span
							>
						</div>
						<div v-if="amountReceived > 0" class="flex justify-between text-sm">
							<span class="text-gray-600">Amount Received:</span>
							<span class="font-semibold text-gray-800"
								>₱{{ formatAmount(amountReceived) }}</span
							>
						</div>
						<div v-if="change > 0" class="flex justify-between text-sm border-t pt-2">
							<span class="text-gray-600">Change:</span>
							<span class="font-bold text-green-600 text-lg"
								>₱{{ formatAmount(change) }}</span
							>
						</div>
						<div
							v-if="loyaltyPointsUsed > 0"
							class="flex justify-between text-sm border-t pt-2"
						>
							<span class="text-gray-600">Loyalty Points Used:</span>
							<span class="font-bold text-red-600"
								>-{{ loyaltyPointsUsed }} points</span
							>
						</div>
						<div
							v-if="loyaltyPointsEarned > 0"
							class="flex justify-between text-sm border-t pt-2"
						>
							<span class="text-gray-600">Loyalty Points Earned:</span>
							<span class="font-bold text-green-600"
								>+{{ loyaltyPointsEarned }} points</span
							>
						</div>
						<div
							v-if="newLoyaltyBalance !== undefined"
							class="flex justify-between text-sm border-t pt-2 bg-purple-50"
						>
							<span class="text-gray-700 font-semibold">New Loyalty Balance:</span>
							<span class="font-bold text-purple-600 text-lg"
								>{{ newLoyaltyBalance }} points</span
							>
						</div>
					</div>

					<!-- Order ID -->
					<div v-if="orderId" class="text-center mb-6">
						<p class="text-xs text-gray-500 mb-1">Order ID</p>
						<p class="text-sm font-mono font-semibold text-gray-700">{{ orderId }}</p>
					</div>

					<!-- Actions -->
					<div class="flex gap-3">
						<button
							@click="printReceipt"
							class="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
						>
							<svg
								class="w-5 h-5 inline mr-2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
								/>
							</svg>
							Print Receipt
						</button>
						<button
							@click="closeAndContinue"
							class="flex-1 px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
						>
							Done
						</button>
					</div>
				</div>
			</div>
		</div>
	</Transition>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from "vue";

const props = defineProps<{
	show: boolean;
	paymentMethod: string;
	total: number;
	vatableAmount?: number;
	vat?: number;
	amountReceived?: number;
	change?: number;
	loyaltyPointsEarned?: number;
	loyaltyPointsUsed?: number;
	newLoyaltyBalance?: number;
	orderId?: string;
}>();

const emit = defineEmits<{
	(e: "close"): void;
	(e: "print"): void;
}>();

const formatAmount = (amount: number) => {
	return amount.toFixed(2);
};

const closeDialog = () => {
	emit("close");
};

const closeAndContinue = () => {
	emit("close");
};

const printReceipt = () => {
	emit("print");
};
</script>

<style scoped>
.dialog-enter-active,
.dialog-leave-active {
	transition: opacity 0.3s ease;
}

.dialog-enter-from,
.dialog-leave-to {
	opacity: 0;
}

.dialog-enter-active .animate-bounce-in,
.dialog-leave-active .animate-bounce-in {
	transition: transform 0.3s ease;
}

.dialog-enter-from .animate-bounce-in {
	transform: scale(0.9);
}

.dialog-leave-to .animate-bounce-in {
	transform: scale(0.9);
}

@keyframes bounce-in {
	0% {
		transform: scale(0.9);
		opacity: 0;
	}
	50% {
		transform: scale(1.05);
	}
	100% {
		transform: scale(1);
		opacity: 1;
	}
}

.animate-bounce-in {
	animation: bounce-in 0.4s ease-out;
}
</style>

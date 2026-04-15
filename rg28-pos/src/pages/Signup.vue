<template>
	<div class="min-h-screen flex">
		<div
			class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-400 to-blue-500 flex-col justify-center items-center p-12 text-white"
		></div>

		<div class="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 p-8">
			<div class="w-full max-w-md">
				<div class="flex items-center justify-start mb-8">
					<div
						class="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-xl mr-3"
					>
						R
					</div>
					<span class="text-2xl font-bold text-gray-900">RG28 Motors</span>
				</div>

				<div class="mb-8">
					<h2 class="text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
					<p class="text-gray-600">Sign up to get started</p>
				</div>

				<form class="space-y-6" @submit.prevent="handleSignup">
					<div>
						<Input
							v-model="fullName"
							required
							name="fullName"
							placeholder="Full Name"
							label="Full Name"
							class="w-full"
						/>
					</div>

					<div>
						<Input
							v-model="email"
							required
							name="email"
							type="email"
							placeholder="Email address"
							label="Email address"
							class="w-full"
						/>
					</div>
					<div>
						<label class="block text-sm font-medium text-gray-700 mb-2"
							>Password</label
						>
						<div class="relative">
							<Input
								v-model="password"
								required
								name="password"
								:type="showPassword ? 'text' : 'password'"
								placeholder="Password"
								class="w-full pr-10"
							/>
							<button
								type="button"
								@click="showPassword = !showPassword"
								class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
							>
								<svg
									v-if="!showPassword"
									class="w-5 h-5"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
									/>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
									/>
								</svg>
								<svg
									v-else
									class="w-5 h-5"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
									/>
								</svg>
							</button>
						</div>
					</div>

					<div>
						<label class="block text-sm font-medium text-gray-700 mb-2"
							>Confirm Password</label
						>
						<div class="relative">
							<Input
								v-model="confirmPassword"
								required
								name="confirmPassword"
								:type="showConfirmPassword ? 'text' : 'password'"
								placeholder="Confirm Password"
								class="w-full pr-10"
							/>
							<button
								type="button"
								@click="showConfirmPassword = !showConfirmPassword"
								class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
							>
								<svg
									v-if="!showConfirmPassword"
									class="w-5 h-5"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
									/>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
									/>
								</svg>
								<svg
									v-else
									class="w-5 h-5"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
									/>
								</svg>
							</button>
						</div>
					</div>

					<div v-if="error" class="text-red-500 text-sm text-center">
						{{ error }}
					</div>

					<div v-if="success" class="text-green-500 text-sm text-center">
						{{ success }}
					</div>

					<Button
						:loading="isLoading"
						variant="solid"
						class="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold"
					>
						Create Account
					</Button>
				</form>

				<div class="mt-8 text-center">
					<span class="text-gray-600">Already have an account? </span>
					<router-link
						to="/account/login"
						class="text-blue-500 hover:text-blue-600 font-semibold"
					>
						Login
					</router-link>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { call } from "frappe-ui";

const router = useRouter();

const fullName = ref("");
const email = ref("");
const phone = ref("");
const password = ref("");
const confirmPassword = ref("");
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const isLoading = ref(false);
const error = ref<string | null>(null);
const success = ref<string | null>(null);

const handleSignup = async () => {
	error.value = null;
	success.value = null;

	// Validation
	if (!fullName.value || !email.value || !password.value) {
		error.value = "Please fill in all required fields";
		return;
	}

	if (password.value !== confirmPassword.value) {
		error.value = "Passwords do not match";
		return;
	}

	if (password.value.length < 8) {
		error.value = "Password must be at least 8 characters long";
		return;
	}

	try {
		isLoading.value = true;

		const result = await call("pos.api.create_customer_account", {
			full_name: fullName.value,
			email: email.value,
			phone: phone.value,
			password: password.value,
		});

		if (result.success) {
			success.value = "Account created successfully! Redirecting to login...";
			setTimeout(() => {
				router.push({
					name: "Login",
					query: { email: email.value },
				});
			}, 2000);
		} else {
			error.value = result.message || "Failed to create account";
		}
	} catch (err: any) {
		error.value = err.message || "An error occurred while creating your account";
	} finally {
		isLoading.value = false;
	}
};
</script>

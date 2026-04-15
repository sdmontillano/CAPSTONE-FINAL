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
					<h2 class="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
					<p class="text-gray-600">Please login to your account</p>
				</div>
				<form class="space-y-6" @submit.prevent="login">
					<div>
						<Input
							v-model="email"
							required
							name="email"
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
					<div v-if="error" class="text-red-500 text-sm text-center">
						{{ error }}
					</div>
					<Button
						:loading="isLoading"
						variant="solid"
						class="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold"
					>
						Login
					</Button>
				</form>

				<div class="mt-8 text-center">
					<span class="text-gray-600">Don't have an account? </span>
					<router-link
						to="/account/signup"
						class="text-blue-500 hover:text-blue-600 font-semibold"
					>
						Signup
					</router-link>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { useAuth } from "@/composables/auth/useAuth";
import { session } from "@/data/session";
import { useRouter, useRoute } from "vue-router";
import { watch, ref } from "vue";

const showPassword = ref(false);

const router = useRouter();
const route = useRoute();
const { email, password, isLoading, error, login } = useAuth();

// Watch for successful login
watch(
	() => session.isLoggedIn,
	(loggedIn) => {
		if (loggedIn) {
			// Get redirect path from query parameter
			const redirectPath = route.query.redirect as string;

			if (redirectPath && redirectPath !== "/account/login") {
				// Redirect back to the page they were trying to access
				router.push(redirectPath);
			} else {
				// Default redirect to home
				router.push({ name: "Home" });
			}
		}
	},
);
</script>

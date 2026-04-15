import { ref, reactive, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useCart } from "@/composables/cart/useCart";
import { userResource } from "@/data/user";

export function useCartPage() {
	const router = useRouter();
	const {
		cartItems,
		cartItemCount,
		cartSubtotal,
		cartTotal,
		updateQuantity: updateQuantityCart,
		removeFromCart: removeFromCartCart,
		createOrder,
		setCustomer,
		setCartType,
	} = useCart();

	const showCheckoutModal = ref(false);
	const showSuccessDialog = ref(false);
	const processingCheckout = ref(false);
	const orderIdResult = ref("");
	const updatingQuantity = ref<Record<string, boolean>>({});
	const removingItem = ref<Record<string, boolean>>({});

	const checkoutForm = reactive({
		paymentMethod: "Cash",
		notes: "",
	});

	const formatPrice = (price: number) => {
		return price.toLocaleString("en-PH", {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		});
	};

	const getCategoryLabel = (category: string | undefined) => {
		if (!category) return "Product";
		return category.charAt(0).toUpperCase() + category.slice(1);
	};

	const updateQuantity = async (sku: string, quantity: number) => {
		updatingQuantity.value[sku] = true;
		try {
			await updateQuantityCart(sku, quantity);
		} catch (error: any) {
			alert(error.message || "Failed to update quantity");
		} finally {
			updatingQuantity.value[sku] = false;
		}
	};

	const removeFromCart = async (sku: string) => {
		removingItem.value[sku] = true;
		try {
			await removeFromCartCart(sku);
		} catch (error: any) {
			alert(error.message || "Failed to remove item");
		} finally {
			removingItem.value[sku] = false;
		}
	};

	const proceedToCheckout = () => {
		if (userResource.data?.email) {
			setCustomer(userResource.data.email);
		}
		setCartType("pre-order");
		showCheckoutModal.value = true;
	};

	const confirmPreOrder = async () => {
		processingCheckout.value = true;

		try {
			const orderId = await createOrder(checkoutForm.paymentMethod);

			showCheckoutModal.value = false;
			orderIdResult.value = orderId;
			showSuccessDialog.value = true;

			checkoutForm.paymentMethod = "Cash";
			checkoutForm.notes = "";
		} catch (error: any) {
			alert(error.message || "Failed to create pre-order");
		} finally {
			processingCheckout.value = false;
		}
	};

	const closeSuccessDialog = () => {
		showSuccessDialog.value = false;
		router.push({ name: "CustomerAccount" });
	};

	const initialize = () => {
		if (userResource.data?.email) {
			setCustomer(userResource.data.email);
		}
		setCartType("pre-order");
	};

	onMounted(() => {
		initialize();
	});

	return {
		cartItems,
		cartItemCount,
		cartSubtotal,
		cartTotal,
		showCheckoutModal,
		showSuccessDialog,
		processingCheckout,
		orderIdResult,
		updatingQuantity,
		removingItem,
		checkoutForm,
		updateQuantity,
		removeFromCart,
		proceedToCheckout,
		confirmPreOrder,
		closeSuccessDialog,
		formatPrice,
		getCategoryLabel,
	};
}


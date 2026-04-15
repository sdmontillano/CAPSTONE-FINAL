import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/composables/auth/useAuth";
import { useCart } from "@/composables/cart/useCart";
import { usePreOrders } from "@/composables/orders/usePreOrders";
import { useLoyalty } from "@/composables/loyalty/useLoyalty";
import { userResource } from "@/data/user";
import { call } from "frappe-ui";

export function useCustomerAccount() {
	const router = useRouter();
	const { logout } = useAuth();
	const { cartItemCount } = useCart();
	const { preOrders, fetchCustomerPreOrders, getPreOrderDetails } = usePreOrders();
	const { customerLoyalty, getCustomerLoyalty } = useLoyalty();

	const loading = ref(true);
	const userName = ref("");
	const userEmail = ref("");
	const loyaltyPoints = ref(0);
	const showOrderDetails = ref(false);
	const showAllOrders = ref(false);
	const showLoyaltyDetails = ref(false);
	const showAccountInfo = ref(false);
	const showFeedback = ref(false);
	const selectedOrder = ref<any>(null);
	const orderTotals = ref<Record<string, number>>({});

	const allPreOrders = computed(() => preOrders.value || []);
	const recentPreOrders = computed(() => allPreOrders.value.slice(0, 3));
	const pendingPickupOrders = computed(() => {
		return allPreOrders.value.filter((order: any) => order.claimed === 0);
	});

	const formatDate = (dateString: string) => {
		if (!dateString) return "N/A";
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const formatNumber = (value: number) => {
		return value.toLocaleString();
	};

	const formatPrice = (value: number) => {
		return value.toLocaleString("en-PH", {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		});
	};

	const getOrderTotal = async (orderId: string) => {
		try {
			const details = await call("pos.api.get_pre_order_details", {
				order_id: orderId,
			});

			const total = details.items.reduce(
				(sum: number, item: any) => sum + (item.subtotal || 0),
				0,
			);

			orderTotals.value[orderId] = total;
		} catch (error) {
			orderTotals.value[orderId] = 0;
		}
	};

	const viewOrderDetails = async (orderId: string) => {
		try {
			const order = await getPreOrderDetails(orderId);
			selectedOrder.value = order;
			showOrderDetails.value = true;
		} catch (error) {
			alert("Failed to load order details");
		}
	};

	const submitFeedback = () => {
		alert("Thank you for your feedback!");
		showFeedback.value = false;
	};

	const loadData = async () => {
		try {
			if (userResource.data) {
				userName.value = userResource.data.full_name || userResource.data.name;
				userEmail.value = userResource.data.email;

				await fetchCustomerPreOrders(userEmail.value);

				if (allPreOrders.value.length > 0) {
					for (const order of allPreOrders.value) {
						await getOrderTotal(order.name);
					}
				}

				try {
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
	};

	onMounted(() => {
		loadData();
	});

	return {
		loading,
		userName,
		userEmail,
		loyaltyPoints,
		showOrderDetails,
		showAllOrders,
		showLoyaltyDetails,
		showAccountInfo,
		showFeedback,
		selectedOrder,
		orderTotals,
		allPreOrders,
		recentPreOrders,
		pendingPickupOrders,
		customerLoyalty,
		cartItemCount,
		formatDate,
		formatNumber,
		formatPrice,
		viewOrderDetails,
		submitFeedback,
		logout,
	};
}


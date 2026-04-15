import { ref } from "vue";
import { call } from "frappe-ui";

export interface PreOrder {
  name: string;
  user_account: string;
  date: string;
  ordered_item: string;
  payment: string;
  claimed: 0 | 1;
  expiry: string;
  items?: any[];
  first_product_image?: string | null;
}

export function usePreOrders() {
  const preOrders = ref<PreOrder[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchPreOrders = async () => {
    loading.value = true;
    error.value = null;

    try {
      const result = await call("frappe.client.get_list", {
        doctype: "Online Pre Order",
        fields: [
          "name",
          "user_account",
          "date",
          "ordered_item",
          "payment",
          "claimed",
          "expiry",
        ],
        limit_page_length: 0,
        order_by: "date desc",
      });

      preOrders.value = result;
    } catch (err: any) {
      error.value = err.message || "Failed to fetch pre-orders";
      console.error("Error fetching pre-orders:", err);
    } finally {
      loading.value = false;
    }
  };

  const fetchCustomerPreOrders = async (customerEmail: string) => {
    loading.value = true;
    error.value = null;

    try {
      const result = await call("pos.api.get_customer_orders_with_images", {
        customer_email: customerEmail,
      });

      preOrders.value = result;
    } catch (err: any) {
      error.value = err.message || "Failed to fetch customer pre-orders";
      console.error("Error fetching customer pre-orders:", err);
    } finally {
      loading.value = false;
    }
  };

  const getPreOrderDetails = async (orderName: string) => {
    loading.value = true;
    error.value = null;

    try {
      const order = await call("pos.api.get_pre_order_details", {
        order_id: orderName,
      });

      return order;
    } catch (err: any) {
      error.value = err.message || "Failed to fetch pre-order details";
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updatePreOrder = async (
    orderName: string,
    updates: { claimed?: 0 | 1; payment?: string; expiry?: string },
  ) => {
    loading.value = true;
    error.value = null;

    try {
      await call("frappe.client.set_value", {
        doctype: "Online Pre Order",
        name: orderName,
        fieldname: updates,
      });

      await fetchPreOrders();
    } catch (err: any) {
      error.value = err.message || "Failed to update pre-order";
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const completePickup = async (
    orderName: string,
    paymentMethod: string,
    loyaltyPoints: number = 0,
  ) => {
    loading.value = true;
    error.value = null;

    try {
      const result = await call("pos.api.claim_pre_order", {
        order_id: orderName,
        loyalty_points_used: loyaltyPoints,
      });

      await fetchPreOrders();

      return result;
    } catch (err: any) {
      error.value = err.message || "Failed to complete pickup";
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const cancelPreOrder = async (orderName: string) => {
    loading.value = true;
    error.value = null;

    try {
      await call("frappe.client.delete", {
        doctype: "Online Pre Order",
        name: orderName,
      });

      await fetchPreOrders();
    } catch (err: any) {
      error.value = err.message || "Failed to cancel pre-order";
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    preOrders,
    loading,
    error,
    fetchPreOrders,
    fetchCustomerPreOrders,
    getPreOrderDetails,
    updatePreOrder,
    completePickup,
    cancelPreOrder,
  };
}

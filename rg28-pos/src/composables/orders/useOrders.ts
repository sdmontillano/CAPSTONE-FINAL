import { ref } from "vue";
import { call } from "frappe-ui";

export interface OrderItem {
  product: string;
  product_name: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Order {
  name?: string;
  customer?: string; // For In Store Order
  user_account?: string; // For Online Pre Order
  customer_name?: string;
  order_date?: string; // For In Store Order
  date?: string; // For Online Pre Order
  subtotal?: number; // For In Store Order
  payment?: string;
  items?: OrderItem[];
  expiry?: string; // For Online Pre Order
  claimed?: number; // For Online Pre Order (Check field = 0/1)
}

export function useOrders() {
  const orders = ref<Order[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchInStoreOrders = async () => {
    loading.value = true;
    error.value = null;

    try {
      const result = await call("frappe.client.get_list", {
        doctype: "In Store Order",
        fields: ["name", "customer", "order_date", "subtotal", "payment"],
        limit_page_length: 0,
        order_by: "creation desc",
      });

      orders.value = result;
    } catch (e: any) {
      error.value = e.message || "Failed to fetch orders";
      console.error("Error fetching orders:", e);
    } finally {
      loading.value = false;
    }
  };

  const fetchOnlinePreOrders = async () => {
    loading.value = true;
    error.value = null;

    try {
      const result = await call("frappe.client.get_list", {
        doctype: "Online Pre Order",
        fields: [
          "name",
          "user_account",
          "date",
          "expiry",
          "claimed",
          "payment",
        ],
        limit_page_length: 0,
        order_by: "creation desc",
      });

      orders.value = result;
    } catch (e: any) {
      error.value = e.message || "Failed to fetch pre-orders";
      console.error("Error fetching pre-orders:", e);
    } finally {
      loading.value = false;
    }
  };

  const createInStoreOrder = async (orderData: Partial<Order>) => {
    loading.value = true;
    error.value = null;

    try {
      const result = await call("frappe.client.insert", {
        doc: {
          doctype: "In Store Order",
          ...orderData,
        },
      });

      return result;
    } catch (e: any) {
      error.value = e.message || "Failed to create order";
      console.error("Error creating order:", e);
      throw e;
    } finally {
      loading.value = false;
    }
  };

  const createOnlinePreOrder = async (orderData: Partial<Order>) => {
    loading.value = true;
    error.value = null;

    try {
      const result = await call("frappe.client.insert", {
        doc: {
          doctype: "Online Pre Order",
          ...orderData,
        },
      });

      return result;
    } catch (e: any) {
      error.value = e.message || "Failed to create pre-order";
      console.error("Error creating pre-order:", e);
      throw e;
    } finally {
      loading.value = false;
    }
  };

  const updateOrderStatus = async (
    doctype: string,
    name: string,
    status: string,
  ) => {
    try {
      const result = await call("frappe.client.set_value", {
        doctype: doctype,
        name: name,
        fieldname: "status",
        value: status,
      });

      return result;
    } catch (e: any) {
      error.value = e.message || "Failed to update order status";
      console.error("Error updating order status:", e);
      throw e;
    }
  };

  return {
    orders,
    loading,
    error,
    fetchInStoreOrders,
    fetchOnlinePreOrders,
    createInStoreOrder,
    createOnlinePreOrder,
    updateOrderStatus,
  };
}

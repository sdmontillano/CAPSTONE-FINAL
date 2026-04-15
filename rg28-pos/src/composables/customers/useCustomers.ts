import { ref, computed } from "vue";
import { call } from "frappe-ui";

export interface Customer {
  name: string;
  name1: string;
  contact_number: string;
  customer_type: string;
  loyalty_card?: string;
  user_account?: string;
  email?: string;
  phone?: string;
  points_balance?: number;
  rfid_tag?: string;
  enabled?: number | boolean;
}

export function useCustomers() {
  const customers = ref<Customer[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchCustomers = async () => {
    loading.value = true;
    error.value = null;

    try {
      // Use custom API that includes loyalty card details
      const result = await call("pos.api.get_customers_with_loyalty");
      customers.value = result;
    } catch (e: any) {
      error.value = e.message || "Failed to fetch customers";
      console.error("Error fetching customers:", e);
    } finally {
      loading.value = false;
    }
  };

  const getCustomer = async (name: string) => {
    try {
      const result = await call("frappe.client.get", {
        doctype: "Customer",
        name: name,
      });
      return result;
    } catch (e: any) {
      error.value = e.message || "Failed to fetch customer";
      console.error("Error fetching customer:", e);
      return null;
    }
  };

  const vipCustomers = computed(() => {
    return customers.value.filter((c) => c.customer_type === "VIP");
  });

  const regularCustomers = computed(() => {
    return customers.value.filter((c) => c.customer_type === "Regular");
  });

  const searchCustomers = computed(() => {
    return (query: string) => {
      if (!query) return customers.value;

      const lowerQuery = query.toLowerCase();
      return customers.value.filter(
        (c) =>
          c.name1?.toLowerCase().includes(lowerQuery) ||
          c.contact_number?.toLowerCase().includes(lowerQuery),
      );
    };
  });

  return {
    customers,
    loading,
    error,
    fetchCustomers,
    getCustomer,
    vipCustomers,
    regularCustomers,
    searchCustomers,
  };
}

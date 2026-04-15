import { ref, computed } from "vue";
import { call } from "frappe-ui";

export interface Sale {
  name: string;
  date: string;
  creation: string;
  method: string;
  amount: number;
  customer_name?: string;
  points_used?: string | number;
  loyalty_points_earned?: number;
}

export interface TransactionHistory {
  name: string;
  transaction_type: string;
  amount: number;
  transaction_date: string;
  reference?: string;
}

// Shared state - singleton pattern
const sales = ref<Sale[]>([]);
const transactions = ref<TransactionHistory[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

export function useSales() {
  const fetchSales = async () => {
    loading.value = true;
    error.value = null;

    try {
      const result = await call("frappe.client.get_list", {
        doctype: "Payment",
        fields: ["name", "date", "creation", "method", "amount", "points_used"],
        limit_page_length: 0,
        order_by: "creation desc",
      });

      sales.value = result;
    } catch (e: any) {
      error.value = e.message || "Failed to fetch sales";
      console.error("Error fetching sales:", e);
    } finally {
      loading.value = false;
    }
  };

  const fetchTransactions = async () => {
    loading.value = true;
    error.value = null;

    try {
      const result = await call("frappe.client.get_list", {
        doctype: "Transaction History",
        fields: [
          "name",
          "transaction_type",
          "amount",
          "transaction_date",
          "reference",
        ],
        limit_page_length: 0,
        order_by: "transaction_date desc",
      });

      transactions.value = result;
    } catch (e: any) {
      error.value = e.message || "Failed to fetch transactions";
      console.error("Error fetching transactions:", e);
    } finally {
      loading.value = false;
    }
  };

  const totalSales = computed(() => {
    return sales.value.reduce(
      (sum, sale) => sum + (Number(sale.amount) || 0),
      0,
    );
  });

  const salesCount = computed(() => {
    return sales.value.length;
  });

  const averageSaleAmount = computed(() => {
    if (sales.value.length === 0) return 0;
    return totalSales.value / sales.value.length;
  });

  const getSalesByDateRange = (startDate: string, endDate: string) => {
    return sales.value.filter((sale) => {
      const saleDate = new Date(sale.date);
      return saleDate >= new Date(startDate) && saleDate <= new Date(endDate);
    });
  };

  const todaySales = computed(() => {
    const today = new Date().toISOString().split("T")[0];
    return sales.value.filter(
      (sale) => sale.date && sale.date.startsWith(today),
    );
  });

  const todayRevenue = computed(() => {
    return todaySales.value.reduce(
      (sum, sale) => sum + (Number(sale.amount) || 0),
      0,
    );
  });

  return {
    sales,
    transactions,
    loading,
    error,
    fetchSales,
    fetchTransactions,
    totalSales,
    salesCount,
    averageSaleAmount,
    getSalesByDateRange,
    todaySales,
    todayRevenue,
  };
}

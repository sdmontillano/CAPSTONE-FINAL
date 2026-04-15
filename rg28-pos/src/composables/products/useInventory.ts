import { ref, computed } from "vue";
import { call } from "frappe-ui";

export interface InventoryTransaction {
  name?: string;
  product: string;
  product_name?: string;
  transaction_type: "Stock In" | "Stock Out" | "Adjustment" | "Return";
  quantity: number;
  previous_stock: number;
  new_stock: number;
  reference?: string;
  notes?: string;
  transaction_date: string;
}

export interface StockAlert {
  product: string;
  product_name: string;
  current_stock: number;
  reorder_level: number;
  status: "Low Stock" | "Out of Stock" | "Overstocked";
}

// Shared state - singleton pattern
const transactions = ref<InventoryTransaction[]>([]);
const alerts = ref<StockAlert[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

export function useInventory() {
  const fetchTransactions = async () => {
    loading.value = true;
    error.value = null;

    try {
      const result = await call("frappe.client.get_list", {
        doctype: "Transaction History",
        fields: ["*"],
        filters: {
          transaction_type: ["in", ["Stock In", "Stock Out", "Adjustment"]],
        },
        limit_page_length: 0,
        order_by: "transaction_date desc",
      });

      transactions.value = result;
    } catch (e: any) {
      error.value = e.message || "Failed to fetch transactions";
      console.error("Error fetching inventory transactions:", e);
    } finally {
      loading.value = false;
    }
  };

  const stockIn = async (
    productName: string,
    quantity: number,
    notes?: string,
  ) => {
    try {
      const product = await call("frappe.client.get", {
        doctype: "Products",
        name: productName,
      });

      const previousStock = product.stock_level;
      const newStock = previousStock + quantity;

      await call("frappe.client.set_value", {
        doctype: "Products",
        name: productName,
        fieldname: "stock_level",
        value: newStock,
      });

      await call("frappe.client.insert", {
        doc: {
          doctype: "Transaction History",
          transaction_type: "Stock In",
          amount: quantity,
          reference: productName,
          transaction_date: new Date().toISOString().split("T")[0],
          notes: notes || `Added ${quantity} units to stock`,
        },
      });

      return { success: true, newStock };
    } catch (e: any) {
      error.value = e.message || "Failed to add stock";
      throw e;
    }
  };

  const stockOut = async (
    productName: string,
    quantity: number,
    notes?: string,
  ) => {
    try {
      const product = await call("frappe.client.get", {
        doctype: "Products",
        name: productName,
      });

      const previousStock = product.stock_level;

      if (previousStock < quantity) {
        throw new Error(
          `Insufficient stock. Available: ${previousStock}, Requested: ${quantity}`,
        );
      }

      const newStock = previousStock - quantity;

      await call("frappe.client.set_value", {
        doctype: "Products",
        name: productName,
        fieldname: "stock_level",
        value: newStock,
      });

      await call("frappe.client.insert", {
        doc: {
          doctype: "Transaction History",
          transaction_type: "Stock Out",
          amount: -quantity,
          reference: productName,
          transaction_date: new Date().toISOString().split("T")[0],
          notes: notes || `Removed ${quantity} units from stock`,
        },
      });

      return { success: true, newStock };
    } catch (e: any) {
      error.value = e.message || "Failed to remove stock";
      throw e;
    }
  };

  const adjustStock = async (
    productName: string,
    newQuantity: number,
    reason: string,
  ) => {
    try {
      const product = await call("frappe.client.get", {
        doctype: "Products",
        name: productName,
      });

      const previousStock = product.stock_level;
      const difference = newQuantity - previousStock;

      await call("frappe.client.set_value", {
        doctype: "Products",
        name: productName,
        fieldname: "stock_level",
        value: newQuantity,
      });

      await call("frappe.client.insert", {
        doc: {
          doctype: "Transaction History",
          transaction_type: "Adjustment",
          amount: difference,
          reference: productName,
          transaction_date: new Date().toISOString().split("T")[0],
          notes: `Stock adjusted: ${reason}`,
        },
      });

      return { success: true, previousStock, newStock: newQuantity };
    } catch (e: any) {
      error.value = e.message || "Failed to adjust stock";
      throw e;
    }
  };

  const fetchStockAlerts = async () => {
    try {
      const products = await call("frappe.client.get_list", {
        doctype: "Products",
        fields: ["name", "name1", "stock_level", "reorder_threshold"],
        limit_page_length: 0,
      });

      alerts.value = products
        .filter((p: any) => p.stock_level <= 10)
        .map((p: any) => ({
          product: p.name,
          product_name: p.name1,
          current_stock: p.stock_level,
          reorder_level: p.reorder_threshold,
          status: p.stock_level === 0 ? "Out of Stock" : "Low Stock",
        }));

      return alerts.value;
    } catch (e: any) {
      error.value = e.message || "Failed to fetch stock alerts";
      throw e;
    }
  };

  const getInventoryValue = async () => {
    try {
      const products = await call("frappe.client.get_list", {
        doctype: "Products",
        fields: ["stock_level", "price"],
        limit_page_length: 0,
      });

      const totalValue = products.reduce((sum: number, p: any) => {
        return sum + p.stock_level * p.price;
      }, 0);

      return totalValue;
    } catch (e: any) {
      error.value = e.message || "Failed to calculate inventory value";
      throw e;
    }
  };

  const stockMovementReport = computed(() => {
    const report = {
      stockIn: 0,
      stockOut: 0,
      adjustments: 0,
      total: 0,
    };

    transactions.value.forEach((t) => {
      if (t.transaction_type === "Stock In")
        report.stockIn += Math.abs(t.quantity);
      if (t.transaction_type === "Stock Out")
        report.stockOut += Math.abs(t.quantity);
      if (t.transaction_type === "Adjustment") report.adjustments += 1;
    });

    report.total = report.stockIn - report.stockOut;

    return report;
  });

  return {
    transactions,
    alerts,
    loading,
    error,
    fetchTransactions,
    stockIn,
    stockOut,
    adjustStock,
    fetchStockAlerts,
    getInventoryValue,
    stockMovementReport,
  };
}

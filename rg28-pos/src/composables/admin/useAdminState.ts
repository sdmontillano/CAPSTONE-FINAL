import { ref, computed, onMounted } from "vue";
import { useProducts } from "@/composables/products/useProducts";
import { useCustomers } from "@/composables/customers/useCustomers";
import { useSales } from "@/composables/orders/useSales";
import { useOrders } from "@/composables/orders/useOrders";
import { useLoyalty } from "@/composables/loyalty/useLoyalty";
import { useInventory } from "@/composables/products/useInventory";
import { useReports } from "@/composables/reports/useReports";
import { usePOSSettings } from "@/composables/usePOSSettings";
import { useRole } from "@/composables/auth/useRole";
import { useToast } from "@/composables/useToast";

// Shared state
let initialized = false;
const { success: showSuccess, error: showError } = useToast();

// Shared state for dashboard analytics
const topCustomers = ref<any[]>([]);
const inventoryValue = ref(0);
const stockAlerts = ref<any[]>([]);

export function useAdminState() {
  // Initialize role-based access
  const {
    currentRole,
    userName,
    userEmail,
    isAdmin,
    isManager,
    isCashier,
    canAccessAdmin,
    canManageInventory,
    canManageCustomers,
    canViewReports,
    canManageLoyalty,
    initializeRole,
  } = useRole();

  // Initialize composables
  const { products, fetchProducts, lowStockProducts, categories } =
    useProducts();
  const { customers, fetchCustomers } = useCustomers();
  const { todayRevenue, salesCount, fetchSales } = useSales();
  const { fetchInStoreOrders, fetchOnlinePreOrders } = useOrders();
  const {
    programs,
    fetchLoyaltyPrograms,
    tierDistribution,
    totalActiveMembers,
    getTopCustomers,
  } = useLoyalty();
  const { fetchStockAlerts, getInventoryValue, stockMovementReport } =
    useInventory();
  const {
    isGenerating: isGeneratingReport,
    generateDailySalesReport,
    generateMonthlySalesReport,
    generateRevenueByCategoryReport,
    generateStockLevelsReport,
    generateStockMovementReport,
    generateCustomerDatabaseReport,
    generateTopCustomersReport,
    exportReportAsCSV,
    exportReportAsJSON,
  } = useReports();

  // POS Settings
  const {
    settings: posSettings,
    loading: settingsLoading,
    fetchSettings: refetchPOSSettings,
    getTaxAmount,
    getPointsEarned,
    getPointsValue,
    canRedeemPoints,
    getMaxRedeemablePoints,
  } = usePOSSettings();

  // Computed values
  const totalStockValue = computed(() => {
    return products.value.reduce((sum, product) => {
      return sum + product.price * product.stock_level;
    }, 0);
  });

  const activeLoyaltyMembers = computed(() => {
    return customers.value.filter((c) => c.loyalty_card).length;
  });

  // Initialize data
  const initializeAdminData = async (force = false) => {
    if (initialized && !force) return;

    initializeRole();

    try {
      await Promise.all([
        fetchProducts(),
        fetchCustomers(),
        fetchSales(),
        fetchInStoreOrders(),
        fetchOnlinePreOrders(),
        fetchLoyaltyPrograms(),
      ]);

      try {
        topCustomers.value = await getTopCustomers(5);
      } catch (e) {
        console.error("Error fetching top customers:", e);
      }

      try {
        stockAlerts.value = await fetchStockAlerts();
      } catch (e) {
        console.error("Error fetching stock alerts:", e);
      }

      try {
        inventoryValue.value = await getInventoryValue();
      } catch (e) {
        console.error("Error fetching inventory value:", e);
      }

      initialized = true;
    } catch (error) {
      console.error("Error initializing admin data:", error);
      showError("Failed to load some data. Please refresh the page.");
    }
  };

  // Reset initialization flag
  const resetInitialization = () => {
    initialized = false;
  };

  return {
    // Role & User
    currentRole,
    userName,
    userEmail,
    isAdmin,
    isManager,
    isCashier,
    canAccessAdmin,
    canManageInventory,
    canManageCustomers,
    canViewReports,
    canManageLoyalty,
    initializeRole,

    // Data
    products,
    customers,
    programs,
    todayRevenue,
    salesCount,
    lowStockProducts,
    categories,
    topCustomers,
    inventoryValue,
    stockAlerts,
    totalStockValue,
    activeLoyaltyMembers,
    tierDistribution,
    totalActiveMembers,

    // Settings
    posSettings,
    settingsLoading,
    refetchPOSSettings,
    getTaxAmount,
    getPointsEarned,
    getPointsValue,
    canRedeemPoints,
    getMaxRedeemablePoints,

    // Functions
    fetchProducts,
    fetchCustomers,
    fetchSales,
    fetchInStoreOrders,
    fetchOnlinePreOrders,
    fetchLoyaltyPrograms,
    fetchStockAlerts,
    getInventoryValue,
    stockMovementReport,
    getTopCustomers,

    // Reports
    isGeneratingReport,
    generateDailySalesReport,
    generateMonthlySalesReport,
    generateRevenueByCategoryReport,
    generateStockLevelsReport,
    generateStockMovementReport,
    generateCustomerDatabaseReport,
    generateTopCustomersReport,
    exportReportAsCSV,
    exportReportAsJSON,

    // Initialize
    initializeAdminData,
    resetInitialization,

    // Toast
    showSuccess,
    showError,
  };
}

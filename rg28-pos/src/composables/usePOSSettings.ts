import { ref, onMounted } from "vue";
import { call } from "frappe-ui";

export interface POSSettings {
  store_name: string;
  store_address: string;
  store_contact: string;
  currency: string;
  tax_rate: number;
  receipt_footer: string;
  enable_loyalty_program: boolean;
  points_per_currency: number;
  points_to_currency_conversion: number;
  minimum_points_to_redeem: number;
  max_discount_percentage: number;
  enable_rfid_scanner: boolean;
  auto_print_receipt: boolean;
  allow_negative_stock: boolean;
  show_stock_warning: boolean;
}

// Shared state across all components
const settings = ref<POSSettings>({
  store_name: "RG28 Auto Parts",
  store_address: "",
  store_contact: "",
  currency: "PHP",
  tax_rate: 0,
  receipt_footer: "Thank you for your business!",
  enable_loyalty_program: true,
  points_per_currency: 1,
  points_to_currency_conversion: 0.01,
  minimum_points_to_redeem: 100,
  max_discount_percentage: 50,
  enable_rfid_scanner: true,
  auto_print_receipt: false,
  allow_negative_stock: false,
  show_stock_warning: true,
});
const loading = ref(false);
const error = ref<string | null>(null);
let isInitialized = false;

export function usePOSSettings() {
  const fetchSettings = async (force = false) => {
    if (!force && isInitialized) return;

    loading.value = true;
    error.value = null;

    try {
      const result = await call(
        "pos.pos.doctype.pos_settings.pos_settings.get_pos_settings",
      );
      if (result) {
        Object.assign(settings.value, result);
        isInitialized = true;
      }
    } catch (e: any) {
      console.error("Error fetching POS settings:", e);
      error.value = e.message || "Failed to load settings";
    } finally {
      loading.value = false;
    }
  };

  const getTaxAmount = (total: number) => {
    if (!settings.value || !settings.value.tax_rate) return 0;
    // Tax calculation: total × tax_rate / 100
    // Example: 100 × 12% = 12
    return (total * settings.value.tax_rate) / 100;
  };

  const getPointsEarned = (amount: number) => {
    if (!settings.value || !settings.value.enable_loyalty_program) return 0;
    return Math.floor(amount * settings.value.points_per_currency);
  };

  const getPointsValue = (points: number) => {
    if (!settings.value) return 0;
    return points * settings.value.points_to_currency_conversion;
  };

  const canRedeemPoints = (points: number) => {
    if (!settings.value) return false;
    return points >= settings.value.minimum_points_to_redeem;
  };

  const getMaxRedeemablePoints = (
    totalAmount: number,
    availablePoints: number,
  ) => {
    if (!settings.value) return 0;

    const maxDiscount =
      (totalAmount * settings.value.max_discount_percentage) / 100;
    const maxPointsByDiscount = Math.floor(
      maxDiscount / settings.value.points_to_currency_conversion,
    );

    return Math.min(maxPointsByDiscount, availablePoints);
  };

  // Auto-fetch on first mount
  onMounted(() => {
    fetchSettings();
  });

  return {
    settings,
    loading,
    error,
    fetchSettings,
    getTaxAmount,
    getPointsEarned,
    getPointsValue,
    canRedeemPoints,
    getMaxRedeemablePoints,
  };
}

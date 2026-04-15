import { ref, computed } from "vue";
import { call } from "frappe-ui";

export interface LoyaltyProgram {
  name?: string;
  customer_id: string;
  customer_name?: string;
  points_balance: number | string;
  points_used?: number | string;
  rfid_tag?: string;
  total_points_earned?: number;
  total_points_redeemed?: number;
  tier?: "Bronze" | "Silver" | "Gold" | "Platinum";
  member_since?: string;
  last_transaction_date?: string;
}

export interface LoyaltyTransaction {
  name?: string;
  customer: string;
  transaction_type: "Earn" | "Redeem" | "Adjustment";
  points: number;
  reference?: string;
  description: string;
  transaction_date: string;
}

export interface CustomerInsight {
  customer: string;
  customer_name: string;
  total_purchases: number;
  total_spent: number;
  average_purchase: number;
  last_purchase_date: string;
  purchase_frequency: number;
  lifetime_value: number;
  preferred_categories: string[];
}

// Shared state - singleton pattern
const programs = ref<LoyaltyProgram[]>([]);
const transactions = ref<LoyaltyTransaction[]>([]);
const insights = ref<CustomerInsight[]>([]);
const customerLoyalty = ref<LoyaltyProgram | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);

export function useLoyalty() {
  const POINTS_CONFIG = {
    pointsPerPeso: 1,
    pesosPerPoint: 1,
    tiers: {
      Bronze: { minPoints: 0, multiplier: 1.0 },
      Silver: { minPoints: 1000, multiplier: 1.2 },
      Gold: { minPoints: 5000, multiplier: 1.5 },
      Platinum: { minPoints: 10000, multiplier: 2.0 },
    },
  };

  const calculateTier = (
    totalPoints: number,
  ): "Bronze" | "Silver" | "Gold" | "Platinum" => {
    if (totalPoints >= 10000) return "Platinum";
    if (totalPoints >= 5000) return "Gold";
    if (totalPoints >= 1000) return "Silver";
    return "Bronze";
  };

  const fetchLoyaltyPrograms = async () => {
    loading.value = true;
    error.value = null;

    try {
      const result = await call("frappe.client.get_list", {
        doctype: "Loyalty Card",
        fields: ["*"],
        limit_page_length: 0,
        order_by: "creation desc",
      });

      programs.value = result;
    } catch (e: any) {
      error.value = e.message || "Failed to fetch loyalty programs";
      console.error("Error fetching loyalty programs:", e);
    } finally {
      loading.value = false;
    }
  };

  const getCustomerLoyalty = async (customerName: string) => {
    loading.value = true;
    error.value = null;

    try {
      const existing = await call("frappe.client.get_list", {
        doctype: "Loyalty Card",
        filters: { customer_id: customerName },
        fields: ["*"],
        limit: 1,
      });

      if (existing && existing.length > 0) {
        customerLoyalty.value = existing[0];
        return existing[0];
      }

      customerLoyalty.value = null;
      return null;
    } catch (e: any) {
      error.value = e.message || "Failed to get loyalty program";
      customerLoyalty.value = null;
      console.error("Error fetching loyalty card:", e);
      throw e;
    } finally {
      loading.value = false;
    }
  };

  const awardPoints = async (
    customerName: string,
    purchaseAmount: number,
    reference?: string,
  ) => {
    try {
      const loyalty = await getCustomerLoyalty(customerName);

      const tier = (loyalty.tier || "Bronze") as
        | "Bronze"
        | "Silver"
        | "Gold"
        | "Platinum";
      const multiplier = POINTS_CONFIG.tiers[tier].multiplier;
      const basePoints = Math.floor(
        purchaseAmount * POINTS_CONFIG.pointsPerPeso,
      );
      const pointsToAward = Math.floor(basePoints * multiplier);

      const newBalance = (loyalty.points_balance || 0) + pointsToAward;
      const newTotalEarned = (loyalty.total_points_earned || 0) + pointsToAward;
      const newTier = calculateTier(newTotalEarned);

      await call("frappe.client.set_value", {
        doctype: "Loyalty Card",
        name: loyalty.name,
        fieldname: {
          points_balance: newBalance,
          total_points_earned: newTotalEarned,
          tier: newTier,
          last_transaction_date: new Date().toISOString().split("T")[0],
        },
      });

      await call("frappe.client.insert", {
        doc: {
          doctype: "Transaction History",
          transaction_type: "Loyalty Points",
          amount: pointsToAward,
          reference: reference || customerName,
          transaction_date: new Date().toISOString().split("T")[0],
          notes: `Earned ${pointsToAward} points from ₱${purchaseAmount} purchase`,
        },
      });

      return {
        pointsAwarded: pointsToAward,
        newBalance,
        newTier,
        tierUpgraded: newTier !== tier,
      };
    } catch (e: any) {
      error.value = e.message || "Failed to award points";
      throw e;
    }
  };

  const redeemPoints = async (
    customerName: string,
    pointsToRedeem: number,
    reference?: string,
  ) => {
    try {
      const loyalty = await getCustomerLoyalty(customerName);

      if (loyalty.points_balance < pointsToRedeem) {
        throw new Error(
          `Insufficient points. Available: ${loyalty.points_balance}, Requested: ${pointsToRedeem}`,
        );
      }

      const discountAmount = pointsToRedeem * POINTS_CONFIG.pesosPerPoint;

      const newBalance = loyalty.points_balance - pointsToRedeem;
      const newTotalRedeemed =
        (loyalty.total_points_redeemed || 0) + pointsToRedeem;

      await call("frappe.client.set_value", {
        doctype: "Loyalty Card",
        name: loyalty.name,
        fieldname: {
          points_balance: newBalance,
          total_points_redeemed: newTotalRedeemed,
          last_transaction_date: new Date().toISOString().split("T")[0],
        },
      });

      await call("frappe.client.insert", {
        doc: {
          doctype: "Transaction History",
          transaction_type: "Loyalty Redemption",
          amount: -pointsToRedeem,
          reference: reference || customerName,
          transaction_date: new Date().toISOString().split("T")[0],
          notes: `Redeemed ${pointsToRedeem} points for ₱${discountAmount} discount`,
        },
      });

      return {
        pointsRedeemed: pointsToRedeem,
        discountAmount,
        newBalance,
      };
    } catch (e: any) {
      error.value = e.message || "Failed to redeem points";
      throw e;
    }
  };

  const getCustomerInsights = async (customerName: string) => {
    try {
      const sales = await call("frappe.client.get_list", {
        doctype: "Successful Sale",
        filters: { customer: customerName },
        fields: ["total_amount", "sale_date"],
        limit_page_length: 0,
      });

      if (sales.length === 0) {
        return null;
      }

      const totalPurchases = sales.length;
      const totalSpent = sales.reduce(
        (sum: number, sale: any) => sum + sale.total_amount,
        0,
      );
      const averagePurchase = totalSpent / totalPurchases;

      const firstPurchase = new Date(sales[sales.length - 1].sale_date);
      const lastPurchase = new Date(sales[0].sale_date);
      const monthsDiff =
        (lastPurchase.getTime() - firstPurchase.getTime()) /
        (1000 * 60 * 60 * 24 * 30);
      const purchaseFrequency = totalPurchases / (monthsDiff || 1);

      const customer = await call("frappe.client.get", {
        doctype: "Customer",
        name: customerName,
      });

      return {
        customer: customerName,
        customer_name: customer.name1,
        total_purchases: totalPurchases,
        total_spent: totalSpent,
        average_purchase: averagePurchase,
        last_purchase_date: sales[0].sale_date,
        purchase_frequency: Math.round(purchaseFrequency * 10) / 10,
        lifetime_value: totalSpent,
        customer_type: customer.customer_type,
        loyalty_tier: customer.loyalty_card ? "Member" : "Non-Member",
      };
    } catch (e: any) {
      error.value = e.message || "Failed to get customer insights";
      throw e;
    }
  };

  const getTopCustomers = async (limit: number = 10) => {
    try {
      const transactions = await call("frappe.client.get_list", {
        doctype: "Transaction History",
        fields: ["customer_id", "payment_id"],
        limit_page_length: 0,
      });

      const paymentIds = transactions
        .map((t: any) => t.payment_id)
        .filter((id: string) => id);

      if (paymentIds.length === 0) {
        return [];
      }

      const payments = await call("frappe.client.get_list", {
        doctype: "Payment",
        filters: [["name", "in", paymentIds]],
        fields: ["name", "amount"],
        limit_page_length: 0,
      });

      // Create payment amount lookup
      const paymentAmounts: { [key: string]: number } = {};
      payments.forEach((payment: any) => {
        paymentAmounts[payment.name] = Number(payment.amount) || 0;
      });

      // Calculate total spending per customer
      const customerSpending: { [key: string]: number } = {};
      transactions.forEach((transaction: any) => {
        const customerId = transaction.customer_id;
        const paymentId = transaction.payment_id;

        if (customerId && paymentId && paymentAmounts[paymentId]) {
          customerSpending[customerId] =
            (customerSpending[customerId] || 0) + paymentAmounts[paymentId];
        }
      });

      // Get customer IDs
      const customerIds = Object.keys(customerSpending);

      if (customerIds.length === 0) {
        return [];
      }

      // The customer_id is actually the RFID tag or customer name
      // First, get loyalty cards by RFID tag
      const loyaltyCards = await call("frappe.client.get_list", {
        doctype: "Loyalty Card",
        filters: [["rfid_tag", "in", customerIds]],
        fields: ["name", "customer_id", "rfid_tag"],
        limit_page_length: 0,
      });

      // Create RFID to customer_id mapping
      const rfidToCustomerId: { [key: string]: string } = {};
      loyaltyCards.forEach((card: any) => {
        if (card.rfid_tag) {
          rfidToCustomerId[card.rfid_tag] = card.customer_id;
        }
      });

      // Also check for "Guest" and direct customer IDs
      customerIds.forEach((id) => {
        if (!rfidToCustomerId[id]) {
          rfidToCustomerId[id] = id; // Keep as is if not an RFID
        }
      });

      // Get unique customer IDs
      const actualCustomerIds = [...new Set(Object.values(rfidToCustomerId))];

      // Fetch customers
      const customers = await call("frappe.client.get_list", {
        doctype: "Customer",
        filters: [["name", "in", actualCustomerIds]],
        fields: ["name", "name1", "user_account"],
        limit_page_length: 0,
      });

      // Get all user account emails for fetching names
      const userEmails = customers
        .map((c: any) => c.user_account)
        .filter((email: string) => email);

      let users: any[] = [];
      if (userEmails.length > 0) {
        users = await call("frappe.client.get_list", {
          doctype: "User",
          filters: [["email", "in", userEmails]],
          fields: ["email", "full_name"],
          limit_page_length: 0,
        });
      }

      // Create user name lookup by email
      const userNames: { [key: string]: string } = {};
      users.forEach((user: any) => {
        userNames[user.email] = user.full_name;
      });

      // Create customer name lookup by customer ID
      const customerNamesByCustomerId: { [key: string]: string } = {};
      customers.forEach((customer: any) => {
        const userName = customer.user_account
          ? userNames[customer.user_account]
          : null;
        customerNamesByCustomerId[customer.name] =
          userName || customer.name1 || customer.name;
      });

      // Map RFID/ID to customer name and consolidate by customer name
      const consolidatedSpending: { [customerName: string]: number } = {};
      Object.keys(customerSpending).forEach((rfidOrId) => {
        const customerId = rfidToCustomerId[rfidOrId];
        const customerName = customerNamesByCustomerId[customerId] || "Guest";
        consolidatedSpending[customerName] =
          (consolidatedSpending[customerName] || 0) + customerSpending[rfidOrId];
      });

      // Sort and return top customers
      const topCustomers = Object.entries(consolidatedSpending)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([customer_name, total_spent]) => ({
          customer_name,
          total_spent,
        }));

      return topCustomers;
    } catch (e: any) {
      error.value = e.message || "Failed to get top customers";
      console.error("Error in getTopCustomers:", e);
      throw e;
    }
  };

  const totalActiveMembers = computed(() => programs.value.length);

  const tierDistribution = computed(() => {
    const distribution = { Bronze: 0, Silver: 0, Gold: 0, Platinum: 0 };
    programs.value.forEach((p) => {
      if (p.tier) {
        distribution[p.tier]++;
      }
    });
    return distribution;
  });

  return {
    programs,
    transactions,
    insights,
    customerLoyalty,
    loading,
    error,
    POINTS_CONFIG,
    fetchLoyaltyPrograms,
    getCustomerLoyalty,
    awardPoints,
    redeemPoints,
    getCustomerInsights,
    getTopCustomers,
    totalActiveMembers,
    tierDistribution,
    calculateTier,
  };
}

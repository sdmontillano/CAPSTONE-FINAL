import { ref, computed } from "vue";
import { call } from "frappe-ui";
import { useInventory } from "../products/useInventory";
import { useLoyalty } from "../loyalty/useLoyalty";

export interface EnhancedCartItem {
  product: string;
  product_name: string;
  price: number;
  quantity: number;
  subtotal: number;
  stock_available?: number;
}

export interface CheckoutOptions {
  customer: string;
  paymentMethod: string;
  applyLoyaltyDiscount?: boolean;
  loyaltyPointsToRedeem?: number;
  pickupDate?: string;
}

export function useEnhancedCart() {
  const cartItems = ref<EnhancedCartItem[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const lastOrderReference = ref<string | null>(null);

  const { stockOut } = useInventory();
  const { awardPoints, redeemPoints } = useLoyalty();

  const addToCart = async (product: any) => {
    try {
      const productDetails = await call("frappe.client.get", {
        doctype: "Products",
        name: product.name,
      });

      const existingItem = cartItems.value.find(
        (item) => item.product === product.name,
      );
      const currentCartQty = existingItem ? existingItem.quantity : 0;
      const newQuantity = currentCartQty + 1;

      if (productDetails.quantity < newQuantity) {
        error.value = `Only ${productDetails.quantity} units available`;
        throw new Error(
          `Insufficient stock. Available: ${productDetails.quantity}`,
        );
      }

      if (existingItem) {
        existingItem.quantity++;
        existingItem.subtotal = existingItem.quantity * existingItem.price;
      } else {
        cartItems.value.push({
          product: product.name,
          product_name: product.product_name || product.name1,
          price: product.price,
          quantity: 1,
          subtotal: product.price,
          stock_available: productDetails.quantity,
        });
      }
    } catch (e: any) {
      error.value = e.message || "Failed to add to cart";
      throw e;
    }
  };

  const removeFromCart = (productName: string) => {
    const index = cartItems.value.findIndex(
      (item) => item.product === productName,
    );
    if (index !== -1) {
      cartItems.value.splice(index, 1);
    }
  };

  const updateQuantity = async (productName: string, quantity: number) => {
    const item = cartItems.value.find((item) => item.product === productName);
    if (item) {
      const productDetails = await call("frappe.client.get", {
        doctype: "Products",
        name: productName,
      });

      if (productDetails.quantity < quantity) {
        error.value = `Only ${productDetails.quantity} units available`;
        throw new Error(
          `Insufficient stock. Available: ${productDetails.quantity}`,
        );
      }

      item.quantity = quantity;
      item.subtotal = item.quantity * item.price;
    }
  };

  const clearCart = () => {
    cartItems.value = [];
    error.value = null;
  };

  const itemCount = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.quantity, 0),
  );

  const subtotal = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.subtotal, 0),
  );

  const tax = computed(() => subtotal.value * 0.12); // 12% VAT

  const total = computed(() => subtotal.value + tax.value);

  const calculateLoyaltyDiscount = (pointsToRedeem: number) => {
    return pointsToRedeem * 1; // 1 point = ₱1
  };

  const generateReceiptNumber = () => {
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    return `RG28-${timestamp}-${random}`;
  };

  const checkoutInStore = async (options: CheckoutOptions) => {
    loading.value = true;
    error.value = null;

    try {
      const {
        customer,
        paymentMethod,
        applyLoyaltyDiscount,
        loyaltyPointsToRedeem,
      } = options;

      let finalAmount = total.value;
      let loyaltyDiscount = 0;

      if (
        applyLoyaltyDiscount &&
        loyaltyPointsToRedeem &&
        loyaltyPointsToRedeem > 0
      ) {
        const redemption = await redeemPoints(customer, loyaltyPointsToRedeem);
        loyaltyDiscount = redemption.discountAmount;
        finalAmount -= loyaltyDiscount;
      }

      const receiptNumber = generateReceiptNumber();
      lastOrderReference.value = receiptNumber;

      const order = await call("frappe.client.insert", {
        doc: {
          doctype: "In Store Order",
          customer: customer,
          order_date: new Date().toISOString().split("T")[0],
          total_amount: finalAmount,
          status: "Completed",
          receipt_number: receiptNumber,
          loyalty_discount: loyaltyDiscount,
        },
      });

      for (const item of cartItems.value) {
        await call("frappe.client.insert", {
          doc: {
            doctype: "Ordered Item",
            order: order.name,
            product: item.product,
            quantity: item.quantity,
            price: item.price,
          },
        });

        await stockOut(
          item.product,
          item.quantity,
          `Sale - Order ${receiptNumber}`,
        );
      }

      await call("frappe.client.insert", {
        doc: {
          doctype: "Payment",
          order: order.name,
          payment_method: paymentMethod,
          amount: finalAmount,
          payment_date: new Date().toISOString().split("T")[0],
          status: "Completed",
          receipt_number: receiptNumber,
        },
      });

      await call("frappe.client.insert", {
        doc: {
          doctype: "Successful Sale",
          customer: customer,
          total_amount: finalAmount,
          sale_date: new Date().toISOString().split("T")[0],
          sale_type: "In-Store",
          receipt_number: receiptNumber,
        },
      });

      const pointsResult = await awardPoints(
        customer,
        finalAmount,
        receiptNumber,
      );

      clearCart();

      return {
        order,
        receiptNumber,
        loyaltyPointsAwarded: pointsResult.pointsAwarded,
        tierUpgraded: pointsResult.tierUpgraded,
        newTier: pointsResult.newTier,
        loyaltyDiscount,
      };
    } catch (e: any) {
      error.value = e.message || "Checkout failed";
      throw e;
    } finally {
      loading.value = false;
    }
  };

  const checkoutPreOrder = async (options: CheckoutOptions) => {
    loading.value = true;
    error.value = null;

    try {
      const {
        customer,
        paymentMethod,
        pickupDate,
        applyLoyaltyDiscount,
        loyaltyPointsToRedeem,
      } = options;

      if (!pickupDate) {
        throw new Error("Pickup date is required for pre-orders");
      }

      let finalAmount = total.value;
      let loyaltyDiscount = 0;

      if (
        applyLoyaltyDiscount &&
        loyaltyPointsToRedeem &&
        loyaltyPointsToRedeem > 0
      ) {
        const redemption = await redeemPoints(customer, loyaltyPointsToRedeem);
        loyaltyDiscount = redemption.discountAmount;
        finalAmount -= loyaltyDiscount;
      }

      const orderNumber = `PRE-${Date.now()}`;
      lastOrderReference.value = orderNumber;

      const order = await call("frappe.client.insert", {
        doc: {
          doctype: "Online Pre Order",
          customer: customer,
          order_date: new Date().toISOString().split("T")[0],
          pickup_date: pickupDate,
          total_amount: finalAmount,
          status: "Pending Pickup",
          order_number: orderNumber,
          loyalty_discount: loyaltyDiscount,
        },
      });

      for (const item of cartItems.value) {
        await call("frappe.client.insert", {
          doc: {
            doctype: "Ordered Item",
            order: order.name,
            product: item.product,
            quantity: item.quantity,
            price: item.price,
          },
        });

        await stockOut(
          item.product,
          item.quantity,
          `Pre-Order Reserved - ${orderNumber}`,
        );
      }

      await call("frappe.client.insert", {
        doc: {
          doctype: "Payment",
          order: order.name,
          payment_method: paymentMethod,
          amount: finalAmount,
          payment_date: new Date().toISOString().split("T")[0],
          status: "Pending",
          order_number: orderNumber,
        },
      });

      await call("frappe.client.insert", {
        doc: {
          doctype: "Delivery",
          order: order.name,
          delivery_date: pickupDate,
          status: "Pending",
          delivery_method: "Store Pickup",
        },
      });

      clearCart();

      return {
        order,
        orderNumber,
        loyaltyDiscount,
        pickupDate,
      };
    } catch (e: any) {
      error.value = e.message || "Pre-order failed";
      throw e;
    } finally {
      loading.value = false;
    }
  };

  const completePickup = async (orderName: string, customerName: string) => {
    try {
      const order = await call("frappe.client.get", {
        doctype: "Online Pre Order",
        name: orderName,
      });

      await call("frappe.client.set_value", {
        doctype: "Online Pre Order",
        name: orderName,
        fieldname: "status",
        value: "Completed",
      });

      const payments = await call("frappe.client.get_list", {
        doctype: "Payment",
        filters: { order: orderName },
        fields: ["name"],
      });

      if (payments.length > 0) {
        await call("frappe.client.set_value", {
          doctype: "Payment",
          name: payments[0].name,
          fieldname: "status",
          value: "Completed",
        });
      }

      const deliveries = await call("frappe.client.get_list", {
        doctype: "Delivery",
        filters: { order: orderName },
        fields: ["name"],
      });

      if (deliveries.length > 0) {
        await call("frappe.client.set_value", {
          doctype: "Delivery",
          name: deliveries[0].name,
          fieldname: {
            status: "Delivered",
            actual_delivery_date: new Date().toISOString().split("T")[0],
          },
        });
      }

      await call("frappe.client.insert", {
        doc: {
          doctype: "Successful Sale",
          customer: customerName,
          total_amount: order.total_amount,
          sale_date: new Date().toISOString().split("T")[0],
          sale_type: "Pre-Order",
          order_reference: order.order_number,
        },
      });

      const pointsResult = await awardPoints(
        customerName,
        order.total_amount,
        order.order_number,
      );

      return {
        success: true,
        pointsAwarded: pointsResult.pointsAwarded,
        tierUpgraded: pointsResult.tierUpgraded,
        newTier: pointsResult.newTier,
      };
    } catch (e: any) {
      error.value = e.message || "Failed to complete pickup";
      throw e;
    }
  };

  return {
    cartItems,
    loading,
    error,
    lastOrderReference,
    itemCount,
    subtotal,
    tax,
    total,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    checkoutInStore,
    checkoutPreOrder,
    completePickup,
    calculateLoyaltyDiscount,
  };
}

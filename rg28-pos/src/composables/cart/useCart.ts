import { ref, computed } from "vue";
import { call } from "frappe-ui";

export interface CartItem {
  sku: string;
  name: string;
  price: number;
  quantity: number;
  product_image?: string;
  category?: string;
  stock_level?: number;
}

export interface Cart {
  items: CartItem[];
  customer?: string;
  type: "in-store" | "pre-order";
}

const cartItems = ref<CartItem[]>([]);
const cartCustomer = ref<string>("");
const cartType = ref<"in-store" | "pre-order">("pre-order");

export function useCart() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  const cartSubtotal = computed(() => {
    return cartItems.value.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);
  });

  const cartItemCount = computed(() => {
    return cartItems.value.reduce((total, item) => {
      return total + item.quantity;
    }, 0);
  });

  const cartTotal = computed(() => {
    return cartSubtotal.value;
  });

  const addToCart = async (product: any, quantity: number = 1) => {
    try {
      const existingIndex = cartItems.value.findIndex(
        (item) => item.sku === product.sku,
      );

      if (existingIndex >= 0) {
        const newQuantity = cartItems.value[existingIndex].quantity + quantity;

        if (newQuantity > product.stock_level) {
          error.value = `Only ${product.stock_level} units available`;
          return false;
        }

        cartItems.value[existingIndex].quantity = newQuantity;
        cartItems.value[existingIndex].stock_level = product.stock_level;
      } else {
        if (quantity > product.stock_level) {
          error.value = `Only ${product.stock_level} units available`;
          return false;
        }

        cartItems.value.push({
          sku: product.sku,
          name: product.name1,
          price: product.price,
          quantity: quantity,
          product_image: product.product_image,
          category: product.category,
          stock_level: product.stock_level,
        });
      }

      await call("pos.api.update_product_stock", {
        sku: product.sku,
        quantity_change: -quantity,
      });

      saveCartToStorage();
      return true;
    } catch (err: any) {
      error.value = err.message || "Failed to add item to cart";
      return false;
    }
  };

  const updateQuantity = async (sku: string, quantity: number) => {
    const index = cartItems.value.findIndex((item) => item.sku === sku);
    if (index >= 0) {
      if (quantity <= 0) {
        await removeFromCart(sku);
      } else {
        const item = cartItems.value[index];
        const oldQuantity = item.quantity;
        const quantityDiff = quantity - oldQuantity;

        if (quantityDiff !== 0) {
          try {
            await call("pos.api.update_product_stock", {
              sku: sku,
              quantity_change: -quantityDiff,
            });

            cartItems.value[index].quantity = quantity;
            saveCartToStorage();
          } catch (err: any) {
            error.value = err.message || "Failed to update quantity";
            return false;
          }
        }
      }
    }
    return true;
  };

  const removeFromCart = async (sku: string) => {
    const item = cartItems.value.find((item) => item.sku === sku);
    if (item) {
      try {
        await call("pos.api.update_product_stock", {
          sku: sku,
          quantity_change: item.quantity,
        });
      } catch (err: any) {
        console.error("Failed to restore stock:", err);
      }
    }

    cartItems.value = cartItems.value.filter((item) => item.sku !== sku);
    saveCartToStorage();
  };

  const clearCart = () => {
    cartItems.value = [];
    cartCustomer.value = "";
    saveCartToStorage();
  };

  const setCustomer = (customer: string) => {
    cartCustomer.value = customer;
    saveCartToStorage();
  };

  const setCartType = (type: "in-store" | "pre-order") => {
    cartType.value = type;
    saveCartToStorage();
  };

  const saveCartToStorage = () => {
    const cartData = {
      items: cartItems.value,
      customer: cartCustomer.value,
      type: cartType.value,
    };
    localStorage.setItem("rg28_cart", JSON.stringify(cartData));
  };

  const loadCartFromStorage = () => {
    const stored = localStorage.getItem("rg28_cart");
    if (stored) {
      try {
        const cartData = JSON.parse(stored);
        cartItems.value = cartData.items || [];
        cartCustomer.value = cartData.customer || "";
        cartType.value = cartData.type || "pre-order";
      } catch (err) {
        cartItems.value = [];
      }
    }
  };

  const createOrder = async (paymentMethod: string = "Cash") => {
    loading.value = true;
    error.value = null;

    try {
      if (cartItems.value.length === 0) {
        throw new Error("Cart is empty");
      }

      let orderId: string;

      if (cartType.value === "pre-order") {
        const result = await call("pos.api.create_online_pre_order", {
          customer: cartCustomer.value || "Guest",
          items: JSON.stringify(cartItems.value),
          payment_method: paymentMethod,
        });

        orderId = result.order_id;
      } else {
        const inStoreOrder = await call("frappe.client.insert", {
          doc: {
            doctype: "In Store Order",
            customer: cartCustomer.value || "Guest",
            order_date: new Date().toISOString().split("T")[0],
            status: "Completed",
            total_amount: cartTotal.value,
            payment_method: paymentMethod,
          },
        });

        orderId = inStoreOrder.name;

        await call("frappe.client.insert", {
          doc: {
            doctype: "Successful Sale",
            customer: cartCustomer.value || "Guest",
            sale_date: new Date().toISOString().split("T")[0],
            total_amount: cartTotal.value,
            payment_method: paymentMethod,
            order_reference: orderId,
          },
        });
      }

      clearCart();
      return orderId;
    } catch (err: any) {
      error.value = err.message || "Failed to create order";
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const applyLoyaltyDiscount = async (
    customerName: string,
    pointsToRedeem: number,
  ) => {
    try {
      const loyaltyCards = await call("frappe.client.get_list", {
        doctype: "Loyalty Card",
        filters: { customer: customerName },
        fields: ["*"],
        limit: 1,
      });

      if (!loyaltyCards || loyaltyCards.length === 0) {
        throw new Error("Customer does not have a loyalty card");
      }

      const loyaltyCard = loyaltyCards[0];

      if (loyaltyCard.points_balance < pointsToRedeem) {
        throw new Error(
          `Insufficient points. Available: ${loyaltyCard.points_balance}`,
        );
      }

      const discountAmount = pointsToRedeem;

      return {
        discountAmount,
        newTotal: Math.max(0, cartTotal.value - discountAmount),
        pointsRedeemed: pointsToRedeem,
        remainingPoints: loyaltyCard.points_balance - pointsToRedeem,
      };
    } catch (err: any) {
      error.value = err.message || "Failed to apply loyalty discount";
      throw err;
    }
  };

  loadCartFromStorage();

  return {
    cartItems,
    cartCustomer,
    cartType,
    loading,
    error,
    cartSubtotal,
    cartItemCount,
    cartTotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    setCustomer,
    setCartType,
    createOrder,
    applyLoyaltyDiscount,
    loadCartFromStorage,
  };
}

import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/composables/auth/useAuth";
import { useCart } from "@/composables/cart/useCart";
import { useProducts } from "@/composables/products/useProducts";
import { userResource } from "@/data/user";

export function useCustomerHome() {
  const router = useRouter();
  const { logout } = useAuth();
  const { cartItemCount, addToCart, setCustomer, setCartType } = useCart();
  const { products, fetchProducts } = useProducts();

  const searchQuery = ref("");
  const featuredProducts = ref<any[]>([]);
  const loadingFeatured = ref(false);
  const addingToCart = ref<Record<string, boolean>>({});
  const showSuccessMessage = ref(false);
  const showProductDetails = ref(false);
  const selectedProduct = ref<any>(null);

  const handleSearch = () => {
    if (searchQuery.value.trim()) {
      router.push({
        name: "ProductsList",
        query: { search: searchQuery.value },
      });
    }
  };

  const scrollToProducts = () => {
    router.push({ name: "ProductsList" });
  };

  const loadFeaturedProducts = async () => {
    loadingFeatured.value = true;
    try {
      // Fetch only 18 latest products directly from API
      const { call } = await import("frappe-ui");
      const result = await call("pos.api.get_products_public", {
        limit: 18,
        search_term: null,
      });
      featuredProducts.value = result;
    } finally {
      loadingFeatured.value = false;
    }
  };

  const addToPreOrder = async (product: any) => {
    addingToCart.value[product.sku] = true;
    try {
      const success = await addToCart(product, 1);
      if (success) {
        const productIndex = featuredProducts.value.findIndex(
          (p) => p.sku === product.sku,
        );
        if (productIndex >= 0) {
          featuredProducts.value[productIndex].stock_level -= 1;
        }

        showSuccessMessage.value = true;
        setTimeout(() => {
          showSuccessMessage.value = false;
        }, 3000);
      }
    } finally {
      addingToCart.value[product.sku] = false;
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const openProductDetails = (product: any) => {
    selectedProduct.value = product;
    showProductDetails.value = true;
  };

  const closeProductDetails = () => {
    showProductDetails.value = false;
    selectedProduct.value = null;
  };

  const addToPreOrderFromDetails = async () => {
    if (selectedProduct.value) {
      await addToPreOrder(selectedProduct.value);
      closeProductDetails();
    }
  };

  const initialize = () => {
    if (userResource.data?.email) {
      setCustomer(userResource.data.email);
    }
    setCartType("pre-order");
    loadFeaturedProducts();
  };

  onMounted(() => {
    initialize();
  });

  return {
    searchQuery,
    cartItemCount,
    featuredProducts,
    loadingFeatured,
    addingToCart,
    showSuccessMessage,
    showProductDetails,
    selectedProduct,
    handleSearch,
    scrollToProducts,
    addToPreOrder,
    formatPrice,
    openProductDetails,
    closeProductDetails,
    addToPreOrderFromDetails,
    logout,
  };
}

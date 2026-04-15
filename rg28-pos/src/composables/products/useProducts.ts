import { ref, computed } from "vue";
import { call } from "frappe-ui";

export interface Product {
  name: string;
  name1: string;
  price: number;
  category: string;
  description: string;
  stock_level: number;
  sku: string;
  reorder_threshold: number;
  supplier: string;
  product_image?: string;
  blob?: string;
}

// Shared state - singleton pattern
const products = ref<Product[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

export function useProducts() {
  const fetchProducts = async () => {
    loading.value = true;
    error.value = null;

    try {
      // Use guest-accessible API endpoint
      const result = await call("pos.api.get_products_public", {
        limit: 1000,
        search_term: null,
      });

      products.value = result;
    } catch (e: any) {
      error.value = e.message || "Failed to fetch products";
      console.error("Error fetching products:", e);
    } finally {
      loading.value = false;
    }
  };

  const getProduct = async (name: string) => {
    try {
      const result = await call("frappe.client.get", {
        doctype: "Products",
        name: name,
      });
      return result;
    } catch (e: any) {
      error.value = e.message || "Failed to fetch product";
      console.error("Error fetching product:", e);
      return null;
    }
  };

  const getProductsByCategory = computed(() => {
    return (category: string) => {
      return products.value.filter((p) => p.category === category);
    };
  });

  const lowStockProducts = computed(() => {
    return products.value.filter((p) => {
      // Use reorder_threshold if set and > 0, otherwise default to 10
      const threshold =
        p.reorder_threshold && p.reorder_threshold > 0
          ? p.reorder_threshold
          : 10;
      return p.stock_level < threshold;
    });
  });

  const searchProducts = computed(() => {
    return (query: string) => {
      if (!query) return products.value;

      const lowerQuery = query.toLowerCase();
      return products.value.filter(
        (p) =>
          p.name1?.toLowerCase().includes(lowerQuery) ||
          p.description?.toLowerCase().includes(lowerQuery) ||
          p.sku?.toLowerCase().includes(lowerQuery) ||
          p.category?.toLowerCase().includes(lowerQuery),
      );
    };
  });

  const categories = computed(() => {
    const cats = new Set(products.value.map((p) => p.category));
    return Array.from(cats).filter(Boolean);
  });

  return {
    products,
    loading,
    error,
    fetchProducts,
    getProduct,
    getProductsByCategory,
    lowStockProducts,
    searchProducts,
    categories,
  };
}

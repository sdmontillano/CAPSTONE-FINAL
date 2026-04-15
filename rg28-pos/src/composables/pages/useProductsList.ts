import { ref, reactive, computed, onMounted, onUnmounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "@/composables/auth/useAuth";
import { useProducts } from "@/composables/products/useProducts";
import { useCart } from "@/composables/cart/useCart";

export function useProductsList() {
	const route = useRoute();
	const router = useRouter();
	const { logout } = useAuth();
	const { products, fetchProducts, loading, categories } = useProducts();
	const { addToCart, cartItemCount } = useCart();

	const searchQuery = ref((route.query.search as string) || "");
	const selectedCategory = ref("");
	const sortBy = ref("name");
	const showSuccessMessage = ref(false);
	const addingToCart = reactive<Record<string, boolean>>({});

	const displayedProducts = ref<any[]>([]);
	const itemsPerPage = 20;
	const loadMoreTrigger = ref<HTMLElement | null>(null);
	let observer: IntersectionObserver | null = null;

	const filteredProducts = computed(() => {
		let result = [...products.value];

		if (searchQuery.value.trim()) {
			result = filterBySearch(result, searchQuery.value.trim().toLowerCase());
		}

		if (selectedCategory.value) {
			result = result.filter(
				(product) => product.category === selectedCategory.value,
			);
		}

		return sortProducts(result, sortBy.value);
	});

	const hasMore = computed(() => {
		return displayedProducts.value.length < filteredProducts.value.length;
	});

	const filterBySearch = (productList: any[], query: string) => {
		return productList.filter(
			(product) =>
				product.name1?.toLowerCase().includes(query) ||
				product.sku?.toLowerCase().includes(query) ||
				product.description?.toLowerCase().includes(query),
		);
	};

	const sortProducts = (productList: any[], sortOption: string) => {
		const sorted = [...productList];

		switch (sortOption) {
			case "name":
				return sorted.sort((a, b) => a.name1.localeCompare(b.name1));
			case "price_asc":
				return sorted.sort((a, b) => a.price - b.price);
			case "price_desc":
				return sorted.sort((a, b) => b.price - a.price);
			case "stock":
				return sorted.sort((a, b) => b.stock_level - a.stock_level);
			default:
				return sorted;
		}
	};

	const loadMore = () => {
		const currentLength = displayedProducts.value.length;
		const nextBatch = filteredProducts.value.slice(
			currentLength,
			currentLength + itemsPerPage,
		);
		displayedProducts.value = [...displayedProducts.value, ...nextBatch];
	};

	const resetDisplayedProducts = () => {
		displayedProducts.value = filteredProducts.value.slice(0, itemsPerPage);
	};

	const handleSearch = () => {
		if (searchQuery.value.trim()) {
			router.push({
				name: "ProductsList",
				query: { search: searchQuery.value },
			});
		} else {
			router.push({ name: "ProductsList" });
		}
		resetDisplayedProducts();
	};

	const applyFilters = () => {
		resetDisplayedProducts();
	};

	const addToPreOrder = async (product: any) => {
		addingToCart[product.sku] = true;
		try {
			await addToCart(product, 1);

			const productIndex = products.value.findIndex((p) => p.sku === product.sku);
			if (productIndex >= 0) {
				products.value[productIndex].stock_level -= 1;
			}

			showSuccessMessage.value = true;
			setTimeout(() => {
				showSuccessMessage.value = false;
			}, 3000);
		} catch (error: any) {
			alert(error.message || "Failed to add to cart");
		} finally {
			addingToCart[product.sku] = false;
		}
	};

	const formatPrice = (value: number) => {
		return value.toLocaleString("en-PH", {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		});
	};

	const setupInfiniteScroll = () => {
		if (loadMoreTrigger.value) {
			observer = new IntersectionObserver(
				(entries) => {
					const entry = entries[0];
					if (entry.isIntersecting && hasMore.value && !loading.value) {
						loadMore();
					}
				},
				{
					rootMargin: "100px",
				},
			);
			observer.observe(loadMoreTrigger.value);
		}
	};

	const initialize = async () => {
		await fetchProducts();
		resetDisplayedProducts();
		setupInfiniteScroll();
	};

	watch(
		() => route.query.search,
		(newSearch) => {
			searchQuery.value = (newSearch as string) || "";
		},
	);

	watch([selectedCategory, sortBy], () => {
		applyFilters();
	});

	onMounted(() => {
		initialize();
	});

	onUnmounted(() => {
		if (observer) {
			observer.disconnect();
		}
	});

	return {
		searchQuery,
		selectedCategory,
		sortBy,
		showSuccessMessage,
		addingToCart,
		displayedProducts,
		filteredProducts,
		hasMore,
		loading,
		categories,
		cartItemCount,
		loadMoreTrigger,
		handleSearch,
		applyFilters,
		addToPreOrder,
		formatPrice,
		logout,
	};
}


import { userResource } from "@/data/user";
import { createRouter, createWebHistory } from "vue-router";
import { session } from "./data/session";
import { useRole } from "./composables/auth/useRole";

const routes = [
	{
		path: "/",
		name: "Home",
		component: () => import("@/pages/Home.vue"),
		meta: {
			title: "RG28 Motors - Browse Products",
			public: true, // Allow guest access
		},
	},
	{
		path: "/account",
		name: "CustomerAccount",
		component: () => import("@/pages/customer/CustomerAccount.vue"),
		meta: {
			requiresAuth: true,
			title: "My Account",
		},
	},
	{
		path: "/cart",
		name: "CartPage",
		component: () => import("@/pages/customer/CartPage.vue"),
		meta: {
			requiresAuth: true,
			title: "Shopping Cart",
			customerOnly: true,
		},
	},
	{
		path: "/product/:sku",
		name: "ProductDetail",
		component: () => import("@/pages/ProductDetail.vue"),
		meta: {
			title: "Product Details",
			public: true,
		},
	},
	{
		path: "/products",
		name: "ProductsList",
		component: () => import("@/pages/customer/ProductsList.vue"),
		meta: {
			title: "Browse Products",
			public: true,
		},
	},
	{
		path: "/customer",
		name: "CustomerHome",
		component: () => import("@/pages/customer/CustomerHome.vue"),
		meta: {
			title: "Customer Home",
			public: true,
		},
	},
	{
		path: "/admin",
		component: () => import("@/pages/admin/AdminDashboard.vue"),
		meta: {
			requiresAuth: true,
			requiredRoles: [
				"System Manager",
				"Administrator",
				"POS Manager",
				"Sales Manager",
				"Stock Manager",
				"POS User",
				"Cashier",
				"Sales User",
			],
		},
		children: [
			{
				path: "",
				name: "AdminDashboard",
				component: () => import("@/pages/admin/Dashboard.vue"),
				meta: {
					title: "Admin Dashboard",
					tab: "dashboard",
				},
			},
			{
				path: "sales",
				name: "AdminSales",
				meta: {
					title: "Sales",
					tab: "sales",
				},
			},
			{
				path: "cashier",
				name: "AdminCashier",
				meta: {
					title: "Cashier / POS",
					tab: "cashier",
				},
			},
			{
				path: "inventory",
				name: "AdminInventory",
				meta: {
					title: "Inventory",
					tab: "inventory",
				},
			},
			{
				path: "customers",
				name: "AdminCustomers",
				meta: {
					title: "Customers",
					tab: "customers",
				},
			},
			{
				path: "loyalty",
				name: "AdminLoyalty",
				meta: {
					title: "Loyalty Program",
					tab: "loyalty",
				},
			},
			{
				path: "reports",
				name: "AdminReports",
				meta: {
					title: "Reports",
					tab: "reports",
				},
			},
			{
				path: "settings",
				name: "AdminSettings",
				meta: {
					title: "Settings",
					tab: "settings",
				},
			},
		],
	},
	{
		path: "/admin/payment",
		name: "PaymentPage",
		component: () => import("@/pages/admin/PaymentPage.vue"),
		meta: {
			requiresAuth: true,
			title: "Process Payment",
			requiredRoles: [
				"System Manager",
				"Administrator",
				"POS Manager",
				"POS User",
				"Cashier",
			],
		},
	},
	{
		name: "Login",
		path: "/account/login",
		component: () => import("@/pages/Login.vue"),
		meta: {
			title: "Login",
			public: true,
		},
	},
	{
		name: "Signup",
		path: "/account/signup",
		component: () => import("@/pages/Signup.vue"),
		meta: {
			title: "Sign Up",
			public: true,
		},
	},
];

const router = createRouter({
	history: createWebHistory("/rg28-pos"),
	routes,
});

router.beforeEach(async (to, from, next) => {
	let isLoggedIn = session.isLoggedIn;
	let userData = null;

	if (isLoggedIn) {
		try {
			if (!userResource.data) {
				await userResource.fetch();
			}
			userData = userResource.data;

			if (!userData) {
				isLoggedIn = false;
			}
		} catch (error) {
			console.error("Failed to fetch user data:", error);
			isLoggedIn = false;
			userData = null;
		}
	}

	if (to.name === "Login" && isLoggedIn && userData) {
		const { initializeRole, getRoleBasedRoute, hasActiveRole } = useRole();
		initializeRole();

		if (hasActiveRole.value) {
			const roleRoute = getRoleBasedRoute();
			next(roleRoute);
			return;
		}
	}

	// Redirect to login if auth required and not logged in
	if (to.meta?.requiresAuth && !isLoggedIn) {
		// Store the intended destination for redirect after login
		next({
			name: "Login",
			query: { redirect: to.fullPath },
		});
		return;
	}

	// Allow guests to access the home page
	// Logged-in users can also browse as guests

	// Role-based access control for protected routes
	if (to.meta?.requiresAuth && isLoggedIn) {
		const {
			initializeRole,
			userRoles,
			canAccessAdmin,
			canAccessPOS,
			getRoleBasedRoute,
			hasFrappeRole,
		} = useRole();

		initializeRole();

		// Check if route is customer-only and user is admin
		if (to.meta?.customerOnly) {
			if (canAccessAdmin.value || canAccessPOS.value) {
				console.warn("Admin users cannot access customer cart");
				next({ name: "AdminDashboard" });
				return;
			}
		}

		// Check if route requires specific roles
		if (to.meta?.requiredRoles && Array.isArray(to.meta.requiredRoles)) {
			const hasRequiredRole = to.meta.requiredRoles.some((role) => hasFrappeRole(role));

			if (!hasRequiredRole) {
				console.warn(
					`User does not have required roles for ${to.name}. ` +
						`Required: ${to.meta.requiredRoles.join(", ")}, ` +
						`User has: ${userRoles.value.join(", ")}`,
				);

				// Redirect to appropriate page based on user's role
				const roleRoute = getRoleBasedRoute();
				next(roleRoute);
				return;
			}
		}

		// Additional check for admin routes
		if (to.name === "AdminDashboard") {
			if (!canAccessAdmin.value && !canAccessPOS.value) {
				console.warn("User does not have permission to access Admin Dashboard");
				next({ name: "Home" });
				return;
			}
		}
	}

	next();
});

export default router;

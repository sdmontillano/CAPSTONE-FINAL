import { ref, computed } from "vue";
import { createResource, call } from "frappe-ui";
import { userResource } from "@/data/user";

export type UserRole =
  | "Customer"
  | "Admin"
  | "Cashier"
  | "Manager"
  | "Sales Staff";

const userRoles = ref<string[]>([]);
const userEmail = ref<string>("");
const userName = ref<string>("");
const loading = ref(false);

export const useRole = () => {
  const currentRole = ref<UserRole | null>(null);

  const fetchUserRoles = async () => {
    loading.value = true;
    try {
      const result = await call("frappe.auth.get_logged_user");

      if (result) {
        userEmail.value = result.email || result.name || "";
        userName.value = result.full_name || result.name || "";

        if (result.roles && Array.isArray(result.roles)) {
          userRoles.value = result.roles;
        } else {
          const rolesResult = await call("frappe.client.get_value", {
            doctype: "User",
            filters: { name: result.name || result.email },
            fieldname: ["roles"],
          });

          if (rolesResult && rolesResult.message) {
            userRoles.value = rolesResult.message.roles || [];
          }
        }

        if (hasAnyRole(["System Manager", "Administrator"])) {
          currentRole.value = "Admin";
        } else if (
          hasAnyRole(["POS Manager", "Sales Manager", "Stock Manager"])
        ) {
          currentRole.value = "Manager";
        } else if (hasAnyRole(["POS User", "Cashier", "Sales User"])) {
          currentRole.value = "Cashier";
        } else if (hasAnyRole(["Sales Person", "Customer"])) {
          currentRole.value = "Customer";
        } else {
          currentRole.value = "Customer";
        }
      }
    } catch (error) {
      console.error("Error fetching user roles:", error);
      currentRole.value = null;
      userRoles.value = [];
    } finally {
      loading.value = false;
    }
  };

  const userRoleResource = createResource({
    url: "frappe.auth.get_logged_user",
    cache: "UserRole",
    auto: true,
    onSuccess(userData: any) {
      if (userData) {
        userEmail.value = userData.email || userData.name || "";
        userName.value = userData.full_name || userData.name || "";

        if (userData.roles && Array.isArray(userData.roles)) {
          userRoles.value = userData.roles;
        }

        if (
          userData?.roles?.includes("System Manager") ||
          userData?.roles?.includes("Administrator")
        ) {
          currentRole.value = "Admin";
        } else if (
          userData?.roles?.includes("POS Manager") ||
          userData?.roles?.includes("Sales Manager") ||
          userData?.roles?.includes("Stock Manager")
        ) {
          currentRole.value = "Manager";
        } else if (
          userData?.roles?.includes("POS User") ||
          userData?.roles?.includes("Cashier") ||
          userData?.roles?.includes("Sales User")
        ) {
          currentRole.value = "Cashier";
        } else {
          currentRole.value = "Customer";
        }
      }
    },
    onError() {
      currentRole.value = null;
      userRoles.value = [];
    },
  });

  const initializeRole = () => {
    if (userResource.data) {
      const userData = userResource.data;
      userEmail.value = userData.email || userData.name || "";
      userName.value = userData.full_name || userData.name || "";

      if (userData.roles && Array.isArray(userData.roles)) {
        userRoles.value = userData.roles;
      } else {
        userRoles.value = [];
      }

      if (
        userRoles.value.includes("System Manager") ||
        userRoles.value.includes("Administrator")
      ) {
        currentRole.value = "Admin";
      } else if (
        userRoles.value.includes("POS Manager") ||
        userRoles.value.includes("Sales Manager") ||
        userRoles.value.includes("Stock Manager")
      ) {
        currentRole.value = "Manager";
      } else if (
        userRoles.value.includes("POS User") ||
        userRoles.value.includes("Cashier") ||
        userRoles.value.includes("Sales User")
      ) {
        currentRole.value = "Cashier";
      } else if (userRoles.value.includes("Customer")) {
        currentRole.value = "Customer";
      } else {
        currentRole.value = "Customer";
      }
    } else {
      currentRole.value = null;
      userRoles.value = [];
    }
  };

  const hasFrappeRole = (role: string): boolean => {
    return userRoles.value.includes(role);
  };

  const hasAnyRole = (roles: string[]): boolean => {
    return roles.some((role) => userRoles.value.includes(role));
  };

  const hasAllRoles = (roles: string[]): boolean => {
    return roles.every((role) => userRoles.value.includes(role));
  };

  const isAdmin = computed(() => currentRole.value === "Admin");
  const isManager = computed(() => currentRole.value === "Manager");
  const isCashier = computed(() => currentRole.value === "Cashier");
  const isCustomer = computed(() => currentRole.value === "Customer");
  const hasActiveRole = computed(() => currentRole.value !== null);

  const canAccessAdmin = computed(() =>
    hasAnyRole([
      "System Manager",
      "Administrator",
      "POS Manager",
      "Sales Manager",
    ]),
  );

  const canAccessPOS = computed(() =>
    hasAnyRole([
      "System Manager",
      "Administrator",
      "POS Manager",
      "POS User",
      "Cashier",
      "Sales User",
    ]),
  );

  const canManageInventory = computed(() =>
    hasAnyRole([
      "System Manager",
      "Administrator",
      "Stock Manager",
      "POS Manager",
    ]),
  );

  const canManageCustomers = computed(() =>
    hasAnyRole([
      "System Manager",
      "Administrator",
      "Sales Manager",
      "POS Manager",
    ]),
  );

  const canViewReports = computed(() =>
    hasAnyRole([
      "System Manager",
      "Administrator",
      "Sales Manager",
      "POS Manager",
      "Stock Manager",
    ]),
  );

  const canManageLoyalty = computed(() =>
    hasAnyRole([
      "System Manager",
      "Administrator",
      "Sales Manager",
      "POS Manager",
    ]),
  );

  const setRole = (role: UserRole) => {
    currentRole.value = role;
  };

  const getRoleBasedRoute = () => {
    if (isAdmin.value || isManager.value) {
      return { name: "AdminDashboard" };
    } else if (isCashier.value) {
      return { name: "AdminDashboard" };
    } else if (isCustomer.value) {
      return { name: "CustomerHome" };
    }
    return { name: "CustomerHome" };
  };

  return {
    currentRole,
    userRoles,
    userEmail,
    userName,
    loading,
    isAdmin,
    isManager,
    isCashier,
    isCustomer,
    hasActiveRole,
    canAccessAdmin,
    canAccessPOS,
    canManageInventory,
    canManageCustomers,
    canViewReports,
    canManageLoyalty,
    hasFrappeRole,
    hasAnyRole,
    hasAllRoles,
    setRole,
    getRoleBasedRoute,
    initializeRole,
    fetchUserRoles,
    userRoleResource,
  };
};

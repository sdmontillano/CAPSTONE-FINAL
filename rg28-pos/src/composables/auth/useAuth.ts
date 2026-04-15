import { ref } from "vue";
import { session } from "@/data/session";

export const useAuth = () => {
  const email = ref("");
  const password = ref("");
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const login = async () => {
    if (!email.value || !password.value) {
      error.value = "Email and password are required";
      return;
    }

    try {
      isLoading.value = true;
      error.value = null;

      await session.login.submit({
        usr: email.value,
        pwd: password.value,
      });
    } catch (err) {
      error.value = "Login failed. Please check your credentials.";
    } finally {
      isLoading.value = false;
    }
  };

  const resetForm = () => {
    email.value = "";
    password.value = "";
    error.value = null;
  };

  const logout = async () => {
    await session.logout.submit();
  };

  const isLoggedIn = session.isLoggedIn;

  return {
    email,
    password,
    isLoading,
    error,
    isLoggedIn,
    login,
    logout,
    resetForm,
  };
};

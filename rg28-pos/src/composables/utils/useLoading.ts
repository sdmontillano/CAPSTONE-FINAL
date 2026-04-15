import { inject } from "vue";

export function useLoading() {
  const loadingBar = inject<any>("loadingBar");

  const showLoading = () => {
    loadingBar?.value?.start();
  };

  const hideLoading = () => {
    loadingBar?.value?.finish();
  };

  const failLoading = () => {
    loadingBar?.value?.fail();
  };

  return {
    showLoading,
    hideLoading,
    failLoading,
  };
}
